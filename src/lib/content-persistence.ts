import type { ContentReview, Popularity, ReviewedContentBundle, ReviewedTechnology, ReviewedStack, ReviewedLearningPath, ReviewedComparisonPreset } from "@/types/content";
import type { ScoreKey, TechnologyScores } from "@/types/domain";
import { scoreKeys } from "@/types/domain";
import { validateReviewedContent } from "@/data/content-validation";

type PersistedReview<T extends ContentReview> = Omit<T, "publicationStatus"> & { contentVersion: 1; published: boolean };
type PopularityContext = Extract<Popularity, { status: "unmeasured" }> | Omit<Extract<Popularity, { status: "measured" }>, "value">;
export type TechnologyContentRow = Omit<PersistedReview<ReviewedTechnology>, "category" | "popularity" | "ratings"> & {
  categorySlug: ReviewedTechnology["category"];
  popularity: number | null; popularityContext: PopularityContext;
  scores: TechnologyScores; scoreRationales: Record<ScoreKey, string>; rubricId: string;
};
export type ContentPersistenceSnapshot = {
  version: 1; rubricId: string;
  sources: ReviewedContentBundle["sources"]; compatibility: ReviewedContentBundle["compatibility"]; relations: ReviewedContentBundle["relations"];
  technologies: readonly TechnologyContentRow[];
  stacks: readonly Omit<PersistedReview<ReviewedStack>, "selections">[];
  stackItems: readonly (ReviewedStack["selections"][number] & { stackSlug: string; position: number })[];
  learningPaths: readonly Omit<PersistedReview<ReviewedLearningPath>, "steps">[];
  learningSteps: readonly (ReviewedLearningPath["steps"][number] & { pathSlug: string; position: number })[];
  comparisonPresets: readonly Omit<PersistedReview<ReviewedComparisonPreset>, "items">[];
  comparisonItems: readonly { comparisonSlug: string; technologySlug: string; position: number }[];
};

function assertReviewedContent(input: ReviewedContentBundle) {
  const issues = validateReviewedContent(input);
  if (issues.length) throw new Error(`Invalid reviewed content: ${issues.join("; ")}`);
}

function persistReview<T extends ContentReview>(input: T) {
  const { publicationStatus, ...content } = input;
  return { ...content, published: publicationStatus === "published", contentVersion: 1 as const };
}

/** A validated pure write plan. This function never opens a connection or writes. */
export function prepareContentForPersistence(authored: ReviewedContentBundle): ContentPersistenceSnapshot {
  assertReviewedContent(authored);
  const input = structuredClone(authored);
  return {
    version: 1, rubricId: input.rubricId, sources: input.sources, compatibility: input.compatibility, relations: input.relations,
    technologies: input.technologies.map((technology) => {
      const { category, popularity, ratings, ...content } = persistReview(technology);
      const scores = Object.fromEntries(scoreKeys.map((key) => [key, ratings[key].score])) as TechnologyScores;
      const scoreRationales = Object.fromEntries(scoreKeys.map((key) => [key, ratings[key].rationale])) as Record<ScoreKey, string>;
      if (popularity.status === "unmeasured") return { ...content, categorySlug: category, popularity: null, popularityContext: popularity, scores, scoreRationales, rubricId: input.rubricId };
      const { value, ...popularityContext } = popularity;
      return { ...content, categorySlug: category, popularity: value, popularityContext, scores, scoreRationales, rubricId: input.rubricId };
    }),
    stacks: input.stacks.map((stack) => {
      const { selections: _selections, ...content } = persistReview(stack);
      return content;
    }),
    stackItems: input.stacks.flatMap((stack) => stack.selections.map((selection, position) => ({ ...selection, stackSlug: stack.slug, position }))),
    learningPaths: input.learningPaths.map((path) => {
      const { steps: _steps, ...content } = persistReview(path);
      return content;
    }),
    learningSteps: input.learningPaths.flatMap((path) => path.steps.map((step, position) => ({ ...step, pathSlug: path.slug, position }))),
    comparisonPresets: input.comparisonPresets.map((preset) => {
      const { items: _items, ...content } = persistReview(preset);
      return content;
    }),
    comparisonItems: input.comparisonPresets.flatMap((preset) => preset.items.map((technologySlug, position) => ({ comparisonSlug: preset.slug, technologySlug, position }))),
  };
}
function restoreReview<T extends { contentVersion: 1; published: boolean }>(row: T) {
  if (row.contentVersion !== 1 || typeof row.published !== "boolean") throw new Error("Unsupported content version or publication flag");
  const { contentVersion: _version, published, ...content } = row;
  const publicationStatus: ContentReview["publicationStatus"] = published ? "published" : "unpublished";
  return { ...content, publicationStatus };
}

function checkPositions<T extends { position: number }>(rows: readonly T[], parent: (row: T) => string, owners: Set<string>) {
  if (!Array.isArray(rows) || rows.length > 10_000) throw new Error("Invalid positioned row collection");
  const positions = new Set<string>();
  for (const row of rows) {
    if (!owners.has(parent(row)) || !Number.isSafeInteger(row.position) || row.position < 0) throw new Error("Orphan row or invalid position");
    const key = JSON.stringify([parent(row), row.position]);
    if (positions.has(key)) throw new Error("Duplicate position within parent");
    positions.add(key);
  }
}

/** Typed DB-adapter projection; validate the reconstructed domain before returning. */
export function restoreContentFromPersistence(stored: ContentPersistenceSnapshot): ReviewedContentBundle {
  const snapshot = structuredClone(stored);
  if (snapshot.version !== 1) throw new Error("Unsupported content snapshot version");
  checkPositions(snapshot.stackItems, (row) => row.stackSlug, new Set(snapshot.stacks.map((row) => row.slug)));
  checkPositions(snapshot.learningSteps, (row) => row.pathSlug, new Set(snapshot.learningPaths.map((row) => row.slug)));
  checkPositions(snapshot.comparisonItems, (row) => row.comparisonSlug, new Set(snapshot.comparisonPresets.map((row) => row.slug)));
  const result: ReviewedContentBundle = {
    rubricId: snapshot.rubricId, sources: snapshot.sources, compatibility: snapshot.compatibility, relations: snapshot.relations,
    technologies: snapshot.technologies.map((row) => {
      const { categorySlug, popularity, popularityContext, scores, scoreRationales, rubricId, ...content } = restoreReview(row);
      if (rubricId !== snapshot.rubricId || Object.keys(scores).length !== scoreKeys.length || Object.keys(scoreRationales).length !== scoreKeys.length || scoreKeys.some((key) => !Object.hasOwn(scores, key) || !Object.hasOwn(scoreRationales, key))) throw new Error("Inconsistent rubric or rating keys");
      let restoredPopularity: Popularity;
      if (popularityContext.status === "unmeasured") {
        if (popularity !== null) throw new Error("Unmeasured popularity must remain null");
        restoredPopularity = popularityContext;
      } else {
        if (popularityContext.status !== "measured" || typeof popularity !== "number") throw new Error("Measured popularity requires a numeric value and context");
        restoredPopularity = { ...popularityContext, value: popularity };
      }
      const ratings = Object.fromEntries(scoreKeys.map((key) => [key, { score: scores[key], rationale: scoreRationales[key] }])) as ReviewedTechnology["ratings"];
      return { ...content, category: categorySlug, popularity: restoredPopularity, ratings };
    }),
    stacks: snapshot.stacks.map((row) => ({ ...restoreReview(row), selections: snapshot.stackItems.filter((item) => item.stackSlug === row.slug).sort((a, b) => a.position - b.position).map(({ stackSlug: _parent, position: _position, ...item }) => item) })),
    learningPaths: snapshot.learningPaths.map((row) => ({ ...restoreReview(row), steps: snapshot.learningSteps.filter((item) => item.pathSlug === row.slug).sort((a, b) => a.position - b.position).map(({ pathSlug: _parent, position: _position, ...item }) => item) })),
    comparisonPresets: snapshot.comparisonPresets.map((row) => ({ ...restoreReview(row), items: snapshot.comparisonItems.filter((item) => item.comparisonSlug === row.slug).sort((a, b) => a.position - b.position).map((item) => item.technologySlug) })),
  };
  assertReviewedContent(result);
  return result;
}
