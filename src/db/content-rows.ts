import { prepareContentForPersistence, restoreContentFromPersistence } from "@/lib/content-persistence";
import type { ContentPersistenceSnapshot, TechnologyContentRow } from "@/lib/content-persistence";
import type { ReviewedContentBundle } from "@/types/content";
import { technologyRelationKinds } from "@/types/content";
import { compatibilityStatuses, difficulties, stackRoles, technologyCategories } from "@/types/domain";
import type { contentSources, technologiesTable, technologyRelations, stacks, stackItems, compatibilityRulesTable, comparisons, comparisonItems, learningPathsTable, learningSteps } from "./schema";

/**
 * Typed column rows using schema property names, not raw driver/network input.
 * The caller supplies the expected rubric; it is not an extra SQL column/table.
 * Only reviewed fields are included: serial step IDs, timestamps and legacy sidecars belong
 * to the writer. Categories remain shared support data; categorySlug supplies
 * their required keys, while approved names/insertion policy belong to the package.
 */
export type ContentRows = {
  rubricId: string;
  sources: readonly Pick<typeof contentSources.$inferSelect, "id" | "title" | "url" | "publisher" | "checkedOn" | "scope" | "supports" | "subjects">[];
  technologies: readonly Pick<typeof technologiesTable.$inferSelect,
    "slug" | "name" | "shortDescription" | "categorySlug" | "difficulty" | "website" | "documentation" | "scope" | "facts" |
    "bestFor" | "notIdealFor" | "strengths" | "weaknesses" | "eligibleRoles" | "covers" | "languageSlugs" |
    "popularity" | "popularityContext" | "scores" | "scoreRationales" | "rubricId" | "contentVersion" | "reviewStatus" | "reviewedOn" | "published">[];
  relations: readonly Pick<typeof technologyRelations.$inferSelect, "sourceSlug" | "targetSlug" | "kind" | "contentVersion">[];
  compatibility: readonly Pick<typeof compatibilityRulesTable.$inferSelect, "id" | "leftSlug" | "rightSlug" | "status" | "critical" | "note" | "basis" | "checkedOn" | "scope" | "conditions" | "evidenceRefs" | "contentVersion">[];
  stacks: readonly Pick<typeof stacks.$inferSelect, "slug" | "name" | "description" | "rationale" | "requiredRoles" | "architecture" | "compatibilityRefs" | "tradeoffs" | "relatedPathSlugs" | "contentVersion" | "reviewStatus" | "reviewedOn" | "published">[];
  stackItems: readonly Pick<typeof stackItems.$inferSelect, "stackSlug" | "role" | "technologySlug" | "position" | "contentVersion">[];
  comparisonPresets: readonly Pick<typeof comparisons.$inferSelect, "slug" | "name" | "scope" | "rationale" | "contentVersion" | "reviewStatus" | "reviewedOn" | "published">[];
  comparisonItems: readonly Pick<typeof comparisonItems.$inferSelect, "comparisonSlug" | "technologySlug" | "position" | "contentVersion">[];
  learningPaths: readonly Pick<typeof learningPathsTable.$inferSelect, "slug" | "title" | "description" | "difficulty" | "prerequisites" | "outcomes" | "estimatedHoursRange" | "relatedTechnologySlugs" | "relatedStackSlugs" | "contentVersion" | "reviewStatus" | "reviewedOn" | "published">[];
  learningSteps: readonly Pick<typeof learningSteps.$inferSelect, "pathSlug" | "stepKey" | "title" | "objective" | "exercise" | "technologySlugs" | "evidenceRefs" | "position" | "contentVersion">[];
};

function sourceColumns(row: ContentRows["sources"][number]) {
  return { id: row.id, title: row.title, url: row.url, publisher: row.publisher, checkedOn: row.checkedOn, scope: row.scope, supports: row.supports, subjects: row.subjects };
}

function encodeReview(row: Pick<TechnologyContentRow, "contentVersion" | "reviewStatus" | "checkedOn" | "published">) {
  return { contentVersion: row.contentVersion, reviewStatus: row.reviewStatus, reviewedOn: row.checkedOn, published: row.published };
}

/** Validate authored content and return detached, explicit reviewed column values. */
export function encodeContentRows(authored: ReviewedContentBundle): ContentRows {
  const snapshot = prepareContentForPersistence(authored);
  return {
    rubricId: snapshot.rubricId,
    sources: snapshot.sources.map(sourceColumns),
    technologies: snapshot.technologies.map((row) => ({
      slug: row.slug, name: row.name, shortDescription: row.summary, categorySlug: row.categorySlug,
      difficulty: row.difficulty, website: row.website, documentation: row.documentation, scope: row.scope, facts: row.facts,
      bestFor: row.editorial.bestFor, notIdealFor: row.editorial.notIdealFor, strengths: row.editorial.strengths, weaknesses: row.editorial.weaknesses,
      eligibleRoles: row.eligibleRoles, covers: row.covers ?? null, languageSlugs: row.languageSlugs ?? null,
      popularity: row.popularity === null ? null : String(row.popularity), popularityContext: row.popularityContext,
      scores: row.scores, scoreRationales: row.scoreRationales, rubricId: row.rubricId, ...encodeReview(row),
    })),
    relations: snapshot.relations.map((row) => ({ sourceSlug: row.sourceSlug, targetSlug: row.targetSlug, kind: row.kind, contentVersion: 1 })),
    compatibility: snapshot.compatibility.map((row) => ({
      id: row.id, leftSlug: row.leftSlug, rightSlug: row.rightSlug, status: row.status, critical: row.critical, note: row.reason,
      basis: row.basis, checkedOn: row.checkedOn, scope: row.scope, conditions: row.conditions, evidenceRefs: row.evidenceRefs, contentVersion: 1,
    })),
    stacks: snapshot.stacks.map((row) => ({
      slug: row.slug, name: row.name, description: row.description, rationale: row.rationale,
      requiredRoles: row.requiredRoles, architecture: row.architecture, compatibilityRefs: row.compatibilityRefs,
      tradeoffs: row.tradeoffs, relatedPathSlugs: row.relatedPathSlugs, ...encodeReview(row),
    })),
    stackItems: snapshot.stackItems.map((row) => ({ stackSlug: row.stackSlug, role: row.role, technologySlug: row.technologySlug, position: row.position, contentVersion: 1 })),
    comparisonPresets: snapshot.comparisonPresets.map((row) => ({ slug: row.slug, name: row.name, scope: row.scope, rationale: row.rationale, ...encodeReview(row) })),
    comparisonItems: snapshot.comparisonItems.map((row) => ({ comparisonSlug: row.comparisonSlug, technologySlug: row.technologySlug, position: row.position, contentVersion: 1 })),
    learningPaths: snapshot.learningPaths.map((row) => ({
      slug: row.slug, title: row.title, description: row.description, difficulty: row.difficulty,
      prerequisites: row.prerequisites, outcomes: row.outcomes, estimatedHoursRange: row.estimatedHours,
      relatedTechnologySlugs: row.relatedTechnologySlugs, relatedStackSlugs: row.relatedStackSlugs, ...encodeReview(row),
    })),
    learningSteps: snapshot.learningSteps.map((row) => ({
      pathSlug: row.pathSlug, stepKey: row.key, title: row.title, objective: row.objective, exercise: row.exercise,
      technologySlugs: row.technologySlugs, evidenceRefs: row.evidenceRefs, position: row.position, contentVersion: 1,
    })),
  };
}

function required<T>(value: T | null | undefined): T {
  if (value === null || value === undefined) throw new Error("Missing reviewed content column");
  return value;
}

function enumColumn<T extends string>(value: string | null, choices: readonly T[]): T {
  const match = choices.find((choice) => choice === value);
  if (match === undefined) throw new Error("Invalid reviewed content enum column");
  return match;
}

function decodeReview(row: Pick<ContentRows["technologies"][number], "contentVersion" | "reviewStatus" | "reviewedOn" | "published">) {
  if (row.contentVersion !== 1 || row.reviewStatus !== "source-reviewed" || typeof row.published !== "boolean") throw new Error("Invalid reviewed content metadata");
  return { contentVersion: 1 as const, reviewStatus: "source-reviewed" as const, checkedOn: required(row.reviewedOn), published: row.published };
}

function decodeCount(value: string | null): number | null {
  if (value === null) return null;
  // Compare the complete spelling (including a possible final newline), then
  // exact digits before Number. Fractional tails may contain only zeros.
  if (typeof value !== "string" || value.match(/^[0-9]+(?:\.0+)?$/)?.[0] !== value) throw new Error("Invalid popularity numeric text");
  const integer = BigInt(value.split(".")[0]);
  if (integer > BigInt(Number.MAX_SAFE_INTEGER)) throw new Error("Popularity exceeds the safe integer range");
  return Number(integer);
}

/** Decode typed v1 columns, then delegate domain and cross-record checks to restore. */
export function decodeContentRows(rows: ContentRows): ReviewedContentBundle {
  for (const group of [rows.technologies, rows.relations, rows.compatibility, rows.stacks, rows.stackItems, rows.comparisonPresets, rows.comparisonItems, rows.learningPaths, rows.learningSteps]) {
    if (group.some((row) => row.contentVersion !== 1)) throw new Error("Unsupported content row version");
  }
  const snapshot: ContentPersistenceSnapshot = {
    version: 1, rubricId: rows.rubricId,
    sources: rows.sources.map(sourceColumns),
    technologies: rows.technologies.map((row) => {
      const popularityContext = required(row.popularityContext);
      // Context must not smuggle a second scalar that reconstruction overwrites.
      if (Object.hasOwn(popularityContext, "value")) throw new Error("Popularity count belongs in its numeric column");
      return {
        slug: row.slug, name: row.name, summary: row.shortDescription, categorySlug: enumColumn(row.categorySlug, technologyCategories),
        difficulty: enumColumn(row.difficulty, difficulties), website: row.website, documentation: row.documentation, scope: required(row.scope), facts: required(row.facts),
        editorial: { bestFor: required(row.bestFor), notIdealFor: required(row.notIdealFor), strengths: required(row.strengths), weaknesses: required(row.weaknesses) },
        eligibleRoles: required(row.eligibleRoles),
        ...(row.covers === null ? {} : { covers: required(row.covers) }),
        ...(row.languageSlugs === null ? {} : { languageSlugs: required(row.languageSlugs) }),
        popularity: decodeCount(row.popularity), popularityContext, scores: row.scores, scoreRationales: required(row.scoreRationales), rubricId: required(row.rubricId), ...decodeReview(row),
      };
    }),
    relations: rows.relations.map((row) => ({ sourceSlug: row.sourceSlug, targetSlug: row.targetSlug, kind: enumColumn(row.kind, technologyRelationKinds) })),
    compatibility: rows.compatibility.map((row) => ({
      id: required(row.id), leftSlug: row.leftSlug, rightSlug: row.rightSlug, status: enumColumn(row.status, compatibilityStatuses), critical: required(row.critical), reason: row.note,
      basis: enumColumn(row.basis, ["documented", "inferred", "unresolved"] as const), checkedOn: required(row.checkedOn), scope: required(row.scope), conditions: required(row.conditions), evidenceRefs: required(row.evidenceRefs),
    })),
    stacks: rows.stacks.map((row) => ({
      slug: row.slug, name: row.name, description: row.description, rationale: row.rationale,
      requiredRoles: required(row.requiredRoles), architecture: required(row.architecture), compatibilityRefs: required(row.compatibilityRefs),
      tradeoffs: required(row.tradeoffs), relatedPathSlugs: required(row.relatedPathSlugs), ...decodeReview(row),
    })),
    stackItems: rows.stackItems.map((row) => ({ stackSlug: row.stackSlug, role: enumColumn(row.role, stackRoles), technologySlug: row.technologySlug, position: row.position })),
    comparisonPresets: rows.comparisonPresets.map((row) => ({ slug: row.slug, name: row.name, scope: required(row.scope), rationale: required(row.rationale), ...decodeReview(row) })),
    comparisonItems: rows.comparisonItems.map((row) => ({ comparisonSlug: row.comparisonSlug, technologySlug: row.technologySlug, position: row.position })),
    learningPaths: rows.learningPaths.map((row) => ({
      slug: row.slug, title: row.title, description: row.description, difficulty: enumColumn(row.difficulty, difficulties),
      prerequisites: required(row.prerequisites), outcomes: required(row.outcomes), estimatedHours: required(row.estimatedHoursRange),
      relatedTechnologySlugs: required(row.relatedTechnologySlugs), relatedStackSlugs: required(row.relatedStackSlugs), ...decodeReview(row),
    })),
    learningSteps: rows.learningSteps.map((row) => ({
      pathSlug: row.pathSlug, key: required(row.stepKey), title: row.title, objective: required(row.objective), exercise: required(row.exercise),
      technologySlugs: required(row.technologySlugs), evidenceRefs: required(row.evidenceRefs), position: row.position,
    })),
  };
  return restoreContentFromPersistence(snapshot);
}
