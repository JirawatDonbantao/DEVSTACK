import { sql, type SQL, type SQLWrapper } from "drizzle-orm";
import { boolean, check, foreignKey, index, integer, jsonb, numeric, pgTable, primaryKey, serial, text, timestamp, unique, uniqueIndex } from "drizzle-orm/pg-core";
import { compatibilityStatuses, difficulties, scoreKeys, stackRoles, technologyCategories, type TechnologyScores } from "@/types/domain";
import { technologyRelationKinds, type ContentSource, type ContentCompatibility, type ReviewedTechnology, type ReviewedStack, type ReviewedLearningPath } from "@/types/content";
import type { TechnologyContentRow } from "@/lib/content-persistence";

// Version 0 is quarantined legacy data. Version 1 requires reviewed payload.
// JSON reference resolution, evidence coverage and cross-record semantics remain
// the canonical writer/reader's responsibility, not a second SQL validator.
const versionColumn = () => integer("content_version").notNull().default(0);
function reviewColumns() {
  return {
    contentVersion: versionColumn(),
    reviewStatus: text("review_status"),
    reviewedOn: text("reviewed_on"),
    published: boolean("published").notNull().default(false),
  };
}
const nonblank = (value: SQLWrapper, maximum = 2000) => sql`char_length(btrim(${value})) > 0 and char_length(${value}) <= ${maximum}`;
const slugShape = (value: SQLWrapper) => sql`${value} ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(${value}) <= 64`;
// Format only: calendar validity (including canonical year 0000) stays in JS.
const isoDateShape = (value: SQLWrapper) => sql`${value} ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'`;
// URL() accepts spellings beyond a lowercase scheme:// prefix. Keep its
// protocol/credentials parsing in the canonical validator.
const urlTextShape = (value: SQLWrapper) => nonblank(value, 2048);
const oneOf = (value: SQLWrapper, values: readonly string[]) => sql`${value} in (${sql.join(values.map((item) => sql`${item}`), sql`, `)})`;
function arrayShape(value: SQLWrapper, minimum = 1, maximum = 32) {
  return sql`case when jsonb_typeof(${value}) = 'array' then jsonb_array_length(${value}) between ${minimum} and ${maximum} else false end`;
}
const versionCheck = (name: string, version: SQLWrapper) => check(`${name}_version_ck`, sql`${version} in (0, 1)`.inlineParams());
const v1Check = (name: string, version: SQLWrapper, predicate: SQL) =>
  check(`${name}_reviewed_ck`, sql`coalesce(${version} = 0 or (${predicate}), false)`.inlineParams());
function reviewCheck(name: string, row: { contentVersion: SQLWrapper; published: SQLWrapper; reviewStatus: SQLWrapper; reviewedOn: SQLWrapper }, predicate: SQL) {
  return check(`${name}_publication_ck`, sql`coalesce(
    (not ${row.published} or ${row.contentVersion} = 1) and
    (${row.contentVersion} = 0 or (${row.reviewStatus} = 'source-reviewed' and ${isoDateShape(row.reviewedOn)} and (${predicate}))), false)`.inlineParams());
}
function exactObject(value: SQLWrapper, keys: readonly string[]) {
  const keyArray = sql`array[${sql.join(keys.map((key) => sql`${key}`), sql`, `)}]::text[]`;
  return sql`case when jsonb_typeof(${value}) = 'object' then ${value} ?& ${keyArray} and ${value} - ${keyArray} = '{}'::jsonb else false end`;
}
function ratingsShape(scores: SQLWrapper, rationales: SQLWrapper) {
  return sql`${exactObject(scores, scoreKeys)} and ${exactObject(rationales, scoreKeys)} and ${sql.join(scoreKeys.map((key) => sql`(
    case when jsonb_typeof(${scores}->${key}) = 'number' then
      (${scores}->>${key})::numeric between 1 and 5 and (${scores}->>${key})::numeric = trunc((${scores}->>${key})::numeric)
    else false end and jsonb_typeof(${rationales}->${key}) = 'string' and ${nonblank(sql`${rationales}->>${key}`)}
  )`), sql` and `)}`;
}

export const categories = pgTable("categories", {
  slug: text("slug").primaryKey(),
  name: text("name").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
}, (table) => [
  check("categories_shape_ck", sql`${oneOf(table.slug, technologyCategories)} and ${nonblank(table.name)}`.inlineParams()),
]);

export const contentSources = pgTable("content_sources", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  url: text("url").notNull(),
  publisher: text("publisher").notNull(),
  checkedOn: text("checked_on").notNull(),
  scope: text("scope").notNull(),
  supports: text("supports").notNull(),
  subjects: jsonb("subjects").$type<ContentSource["subjects"]>().notNull(),
}, (table) => [
  check("content_sources_shape_ck", sql`coalesce(${slugShape(table.id)} and ${nonblank(table.title)} and ${urlTextShape(table.url)}
    and ${nonblank(table.publisher)} and ${isoDateShape(table.checkedOn)} and ${nonblank(table.scope)}
    and ${nonblank(table.supports)} and ${arrayShape(table.subjects)}, false)`.inlineParams()),
]);

export const technologiesTable = pgTable("technologies", {
  slug: text("slug").primaryKey(),
  name: text("name").notNull(),
  shortDescription: text("short_description").notNull(),
  // Legacy-only fields remain available without fabricating reviewed values.
  description: text("description"),
  categorySlug: text("category_slug").notNull().references(() => categories.slug),
  languages: jsonb("languages").$type<string[]>(),
  difficulty: text("difficulty").notNull(),
  bestFor: jsonb("best_for").$type<ReviewedTechnology["editorial"]["bestFor"]>(),
  notIdealFor: jsonb("not_ideal_for").$type<ReviewedTechnology["editorial"]["notIdealFor"]>(),
  strengths: jsonb("strengths").$type<ReviewedTechnology["editorial"]["strengths"]>(),
  weaknesses: jsonb("weaknesses").$type<ReviewedTechnology["editorial"]["weaknesses"]>(),
  useCases: jsonb("use_cases").$type<string[]>(),
  tags: jsonb("tags").$type<string[]>(),
  website: text("website").notNull(),
  documentation: text("documentation").notNull(),
  github: text("github"),
  license: text("license"),
  // String mode keeps precision until the future adapter validates and converts.
  popularity: numeric("popularity"),
  legacyPopularity: integer("legacy_popularity"),
  popularityContext: jsonb("popularity_context").$type<TechnologyContentRow["popularityContext"]>(),
  scores: jsonb("scores").$type<TechnologyScores>().notNull(),
  scoreRationales: jsonb("score_rationales").$type<TechnologyContentRow["scoreRationales"]>(),
  rubricId: text("rubric_id"),
  scope: text("scope"),
  facts: jsonb("facts").$type<ReviewedTechnology["facts"]>(),
  eligibleRoles: jsonb("eligible_roles").$type<ReviewedTechnology["eligibleRoles"]>(),
  covers: jsonb("covers").$type<NonNullable<ReviewedTechnology["covers"]>>(),
  languageSlugs: jsonb("language_slugs").$type<NonNullable<ReviewedTechnology["languageSlugs"]>>(),
  ...reviewColumns(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  unique("technologies_slug_version_uq").on(table.slug, table.contentVersion),
  index("technologies_category_idx").on(table.categorySlug),
  index("technologies_published_idx").on(table.published),
  index("technologies_public_lookup_idx").on(table.contentVersion, table.published, table.name),
  versionCheck("technologies", table.contentVersion),
  reviewCheck("technologies", table, sql`${slugShape(table.slug)} and ${nonblank(table.name)} and ${nonblank(table.shortDescription)}
    and ${oneOf(table.difficulty, difficulties)} and ${urlTextShape(table.website)} and ${urlTextShape(table.documentation)}
    and ${nonblank(table.scope)} and ${slugShape(table.rubricId)} and ${arrayShape(table.facts, 1, 16)}
    and ${arrayShape(table.eligibleRoles, 0, 8)} and ${table.eligibleRoles} <@ ${JSON.stringify(stackRoles)}::jsonb
    and (${table.covers} is null or (${arrayShape(table.covers, 0, 1)} and ${table.covers} <@ '["backend"]'::jsonb))
    and (${table.languageSlugs} is null or ${arrayShape(table.languageSlugs, 0, 32)})
    and ${arrayShape(table.bestFor)} and ${arrayShape(table.notIdealFor)} and ${arrayShape(table.strengths)} and ${arrayShape(table.weaknesses)}`),
  v1Check("technologies_ratings", table.contentVersion, ratingsShape(table.scores, table.scoreRationales)),
  check("technologies_popularity_ck", sql`coalesce(
    (${table.contentVersion} = 0 and ${table.popularity} is null and ${table.popularityContext} is null) or
    (${table.contentVersion} = 1 and case when jsonb_typeof(${table.popularityContext}) = 'object' then
      (${table.popularityContext}->>'status' = 'unmeasured' and ${table.popularity} is null
        and jsonb_typeof(${table.popularityContext}->'note') = 'string' and ${nonblank(sql`${table.popularityContext}->>'note'`)}) or
      (${table.popularityContext}->>'status' = 'measured' and ${table.popularity} >= 0 and ${table.popularity} <= 9007199254740991
        and ${table.popularity} = trunc(${table.popularity}) and jsonb_typeof(${table.popularityContext}->'basis') = 'string'
        and ${nonblank(sql`${table.popularityContext}->>'basis'`)} and jsonb_typeof(${table.popularityContext}->'measuredOn') = 'string'
        and ${isoDateShape(sql`${table.popularityContext}->>'measuredOn'`)} and ${arrayShape(sql`${table.popularityContext}->'evidenceRefs'`)})
      else false end), false)`.inlineParams()),
]);

export const technologyRelations = pgTable("technology_relations", {
  sourceSlug: text("source_slug").notNull(),
  targetSlug: text("target_slug").notNull(),
  kind: text("kind").notNull(),
  contentVersion: versionColumn(),
}, (table) => [
  primaryKey({ columns: [table.sourceSlug, table.targetSlug, table.kind] }),
  foreignKey({ name: "technology_relations_source_version_fk", columns: [table.sourceSlug, table.contentVersion], foreignColumns: [technologiesTable.slug, technologiesTable.contentVersion] }).onDelete("cascade"),
  foreignKey({ name: "technology_relations_target_version_fk", columns: [table.targetSlug, table.contentVersion], foreignColumns: [technologiesTable.slug, technologiesTable.contentVersion] }).onDelete("cascade"),
  index("technology_relations_target_idx").on(table.targetSlug, table.contentVersion),
  versionCheck("technology_relations", table.contentVersion),
  v1Check("technology_relations", table.contentVersion, sql`${oneOf(table.kind, technologyRelationKinds)} and ${table.sourceSlug} <> ${table.targetSlug}`),
]);

export const stacks = pgTable("stack_templates", {
  slug: text("slug").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  difficulty: text("difficulty"),
  suitableFor: jsonb("suitable_for").$type<string[]>(),
  pros: jsonb("pros").$type<string[]>(),
  cons: jsonb("cons").$type<string[]>(),
  rationale: text("rationale").notNull(),
  requiredRoles: jsonb("required_roles").$type<ReviewedStack["requiredRoles"]>(),
  architecture: jsonb("architecture").$type<ReviewedStack["architecture"]>(),
  compatibilityRefs: jsonb("compatibility_refs").$type<ReviewedStack["compatibilityRefs"]>(),
  tradeoffs: jsonb("tradeoffs").$type<ReviewedStack["tradeoffs"]>(),
  relatedPathSlugs: jsonb("related_path_slugs").$type<ReviewedStack["relatedPathSlugs"]>(),
  ...reviewColumns(),
}, (table) => [
  unique("stack_templates_slug_version_uq").on(table.slug, table.contentVersion),
  index("stack_templates_public_lookup_idx").on(table.contentVersion, table.published, table.name),
  versionCheck("stack_templates", table.contentVersion),
  reviewCheck("stack_templates", table, sql`${slugShape(table.slug)} and ${nonblank(table.name)} and ${nonblank(table.description)}
    and ${nonblank(table.rationale)} and ${arrayShape(table.requiredRoles, 1, 8)} and ${table.requiredRoles} <@ ${JSON.stringify(stackRoles)}::jsonb
    and jsonb_typeof(${table.architecture}) = 'object'
    and ${oneOf(sql`${table.architecture}->>'kind'`, ["integrated", "separate-backend", "api", "partial"])}
    and ${oneOf(sql`${table.architecture}->>'languageRole'`, ["frontend", "backend"])}
    and ${nonblank(sql`${table.architecture}->>'explanation'`)}
    and ${arrayShape(table.compatibilityRefs)} and ${arrayShape(table.tradeoffs)} and ${arrayShape(table.relatedPathSlugs, 0, 32)}`),
]);

export const stackItems = pgTable("stack_template_items", {
  stackSlug: text("stack_slug").notNull(),
  technologySlug: text("technology_slug").notNull(),
  role: text("role").notNull(),
  position: integer("position").notNull(),
  contentVersion: versionColumn(),
}, (table) => [
  primaryKey({ columns: [table.stackSlug, table.role] }),
  foreignKey({ name: "stack_items_parent_version_fk", columns: [table.stackSlug, table.contentVersion], foreignColumns: [stacks.slug, stacks.contentVersion] }).onDelete("cascade"),
  foreignKey({ name: "stack_items_technology_version_fk", columns: [table.technologySlug, table.contentVersion], foreignColumns: [technologiesTable.slug, technologiesTable.contentVersion] }),
  uniqueIndex("stack_items_technology_uq").on(table.stackSlug, table.technologySlug).where(sql`${table.contentVersion} = 1`),
  uniqueIndex("stack_items_position_uq").on(table.stackSlug, table.position).where(sql`${table.contentVersion} = 1`),
  index("stack_items_technology_idx").on(table.technologySlug, table.contentVersion),
  versionCheck("stack_items", table.contentVersion),
  v1Check("stack_items", table.contentVersion, sql`${oneOf(table.role, stackRoles)} and ${table.position} >= 0`),
]);

export const compatibilityRulesTable = pgTable("compatibility_rules", {
  leftSlug: text("left_slug").notNull(),
  rightSlug: text("right_slug").notNull(),
  status: text("status").notNull(),
  note: text("note").notNull(),
  id: text("id"),
  critical: boolean("critical"),
  basis: text("basis"),
  checkedOn: text("checked_on"),
  scope: text("scope"),
  conditions: jsonb("conditions").$type<ContentCompatibility["conditions"]>(),
  evidenceRefs: jsonb("evidence_refs").$type<ContentCompatibility["evidenceRefs"]>(),
  contentVersion: versionColumn(),
}, (table) => [
  primaryKey({ columns: [table.leftSlug, table.rightSlug] }),
  foreignKey({ name: "compatibility_left_version_fk", columns: [table.leftSlug, table.contentVersion], foreignColumns: [technologiesTable.slug, technologiesTable.contentVersion] }).onDelete("cascade"),
  foreignKey({ name: "compatibility_right_version_fk", columns: [table.rightSlug, table.contentVersion], foreignColumns: [technologiesTable.slug, technologiesTable.contentVersion] }).onDelete("cascade"),
  uniqueIndex("compatibility_id_uq").on(table.id).where(sql`${table.contentVersion} = 1`),
  uniqueIndex("compatibility_pair_uq").on(sql`least(${table.leftSlug}, ${table.rightSlug})`, sql`greatest(${table.leftSlug}, ${table.rightSlug})`).where(sql`${table.contentVersion} = 1`),
  index("compatibility_right_idx").on(table.rightSlug, table.contentVersion),
  versionCheck("compatibility", table.contentVersion),
  v1Check("compatibility", table.contentVersion, sql`${slugShape(table.id)} and ${table.leftSlug} <> ${table.rightSlug}
    and ${oneOf(table.status, compatibilityStatuses)} and ${table.critical} is not null and ${nonblank(table.note)}
    and ${oneOf(table.basis, ["documented", "inferred", "unresolved"])}
    and (${table.status} = 'unknown') = (${table.basis} = 'unresolved')
    and ${isoDateShape(table.checkedOn)} and ${nonblank(table.scope)} and ${arrayShape(table.conditions)} and ${arrayShape(table.evidenceRefs)}`),
]);

export const comparisons = pgTable("comparison_presets", {
  slug: text("slug").primaryKey(),
  name: text("name").notNull(),
  scope: text("scope"),
  rationale: text("rationale"),
  ...reviewColumns(),
}, (table) => [
  unique("comparison_presets_slug_version_uq").on(table.slug, table.contentVersion),
  index("comparison_presets_public_lookup_idx").on(table.contentVersion, table.published, table.name),
  versionCheck("comparison_presets", table.contentVersion),
  reviewCheck("comparison_presets", table, sql`${slugShape(table.slug)} and ${nonblank(table.name)} and ${nonblank(table.scope)} and ${nonblank(table.rationale)}`),
]);

export const comparisonItems = pgTable("comparison_preset_items", {
  comparisonSlug: text("comparison_slug").notNull(),
  technologySlug: text("technology_slug").notNull(),
  position: integer("position").notNull(),
  contentVersion: versionColumn(),
}, (table) => [
  primaryKey({ columns: [table.comparisonSlug, table.technologySlug] }),
  foreignKey({ name: "comparison_items_parent_version_fk", columns: [table.comparisonSlug, table.contentVersion], foreignColumns: [comparisons.slug, comparisons.contentVersion] }).onDelete("cascade"),
  foreignKey({ name: "comparison_items_technology_version_fk", columns: [table.technologySlug, table.contentVersion], foreignColumns: [technologiesTable.slug, technologiesTable.contentVersion] }),
  uniqueIndex("comparison_items_position_uq").on(table.comparisonSlug, table.position).where(sql`${table.contentVersion} = 1`),
  index("comparison_items_technology_idx").on(table.technologySlug, table.contentVersion),
  versionCheck("comparison_items", table.contentVersion),
  v1Check("comparison_items", table.contentVersion, sql`${table.position} >= 0`),
]);

export const learningPathsTable = pgTable("learning_paths", {
  slug: text("slug").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  difficulty: text("difficulty").notNull(),
  outcome: text("outcome"),
  estimatedHours: integer("estimated_hours"),
  prerequisites: jsonb("prerequisites").$type<ReviewedLearningPath["prerequisites"]>(),
  outcomes: jsonb("outcomes").$type<ReviewedLearningPath["outcomes"]>(),
  estimatedHoursRange: jsonb("estimated_hours_range").$type<ReviewedLearningPath["estimatedHours"]>(),
  relatedTechnologySlugs: jsonb("related_technology_slugs").$type<ReviewedLearningPath["relatedTechnologySlugs"]>(),
  relatedStackSlugs: jsonb("related_stack_slugs").$type<ReviewedLearningPath["relatedStackSlugs"]>(),
  ...reviewColumns(),
}, (table) => [
  unique("learning_paths_slug_version_uq").on(table.slug, table.contentVersion),
  index("learning_paths_public_lookup_idx").on(table.contentVersion, table.published, table.title),
  versionCheck("learning_paths", table.contentVersion),
  reviewCheck("learning_paths", table, sql`${slugShape(table.slug)} and ${nonblank(table.title)} and ${nonblank(table.description)}
    and ${oneOf(table.difficulty, difficulties)} and ${arrayShape(table.prerequisites)} and ${arrayShape(table.outcomes)}
    and ${arrayShape(table.relatedTechnologySlugs)} and ${arrayShape(table.relatedStackSlugs)}
    and jsonb_typeof(${table.estimatedHoursRange}) = 'object' and ${table.estimatedHoursRange}->>'basis' = 'editorial-estimate'
    and case when jsonb_typeof(${table.estimatedHoursRange}->'minimum') = 'number' and jsonb_typeof(${table.estimatedHoursRange}->'maximum') = 'number' then
      (${table.estimatedHoursRange}->>'minimum')::numeric > 0 and
      (${table.estimatedHoursRange}->>'maximum')::numeric >= (${table.estimatedHoursRange}->>'minimum')::numeric
    else false end`),
]);

export const learningSteps = pgTable("learning_path_steps", {
  id: serial("id").primaryKey(),
  pathSlug: text("path_slug").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  technologySlug: text("technology_slug").references(() => technologiesTable.slug),
  position: integer("position").notNull(),
  stepKey: text("step_key"),
  objective: text("objective"),
  exercise: text("exercise"),
  technologySlugs: jsonb("technology_slugs").$type<ReviewedLearningPath["steps"][number]["technologySlugs"]>(),
  evidenceRefs: jsonb("evidence_refs").$type<ReviewedLearningPath["steps"][number]["evidenceRefs"]>(),
  contentVersion: versionColumn(),
}, (table) => [
  foreignKey({ name: "learning_steps_parent_version_fk", columns: [table.pathSlug, table.contentVersion], foreignColumns: [learningPathsTable.slug, learningPathsTable.contentVersion] }).onDelete("cascade"),
  index("learning_steps_path_idx").on(table.pathSlug),
  uniqueIndex("learning_steps_key_uq").on(table.pathSlug, table.stepKey).where(sql`${table.contentVersion} = 1`),
  uniqueIndex("learning_steps_position_uq").on(table.pathSlug, table.position).where(sql`${table.contentVersion} = 1`),
  versionCheck("learning_steps", table.contentVersion),
  v1Check("learning_steps", table.contentVersion, sql`${slugShape(table.stepKey)}
    and left(${table.stepKey}, char_length(${table.pathSlug}) + 1) = ${table.pathSlug} || '-'
    and ${table.position} >= 0 and ${nonblank(table.title)} and ${nonblank(table.objective)} and ${nonblank(table.exercise)}
    and ${arrayShape(table.technologySlugs, 1, 2)} and ${arrayShape(table.evidenceRefs)}`),
]);
