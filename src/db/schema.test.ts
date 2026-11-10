// @vitest-environment node
import { describe, expect, it } from "vitest";
import { is, SQL } from "drizzle-orm";
import { getTableConfig, PgDialect, type PgTable } from "drizzle-orm/pg-core";
import * as schema from "./schema";
import { reviewedContentFixture } from "@/test/fixtures/reviewed-content";
import { validateReviewedContent } from "@/data/content-validation";
import { prepareContentForPersistence } from "@/lib/content-persistence";
import type { ReviewedTechnology } from "@/types/content";

const dialect = new PgDialect();
const parents = [schema.technologiesTable, schema.stacks, schema.comparisons, schema.learningPathsTable];
function declaredChecks(table: PgTable) {
  return getTableConfig(table).checks.map((check) => dialect.sqlToQuery(check.value).sql).join("\n");
}
function columns(table: PgTable) { return getTableConfig(table).columns.map((column) => column.name); }

function catalogOnlyFixture() {
  const input = reviewedContentFixture();
  const tool: ReviewedTechnology = {
    ...structuredClone(input.technologies[0]), slug: "fixture-catalog-only", name: "TEST ONLY tool", category: "tooling",
    summary: "TEST ONLY structural fixture", scope: "TEST ONLY; not authored publication content",
    eligibleRoles: [], publicationStatus: "published", website: "https://example.test", documentation: "https://example.test/docs",
    facts: [{ text: "TEST ONLY claim", evidenceRefs: ["fixture-evidence"] }],
  };
  delete tool.covers;
  delete tool.languageSlugs;
  input.technologies = [...input.technologies, tool];
  input.sources = [...input.sources, { id: "fixture-evidence", title: "TEST ONLY", publisher: "TEST ONLY", url: "https://example.test/source", checkedOn: "2026-10-15", scope: "TEST ONLY", supports: "TEST ONLY claim", subjects: [tool.slug] }];
  return { input, tool };
}

describe("reviewed storage declarations (no PostgreSQL execution)", () => {
  it.each(parents.map((table) => ({ table, name: getTableConfig(table).name })))("keeps $name legacy rows quarantined and defaults publication to false", ({ table }) => {
    const config = getTableConfig(table);
    expect(config.columns.find((column) => column.name === "published")).toMatchObject({ notNull: true, default: false });
    expect(config.columns.find((column) => column.name === "content_version")).toMatchObject({ notNull: true, default: 0 });
    expect(config.uniqueConstraints.some((unique) => unique.columns.map((column) => column.name).join() === "slug,content_version")).toBe(true);
    const checks = declaredChecks(table);
    expect(checks).toContain("coalesce");
    expect(checks).toContain("source-reviewed");
    expect(checks).toContain('"published"');
    expect(checks).toContain('"reviewed_on"');
  });

  it("declares source provenance without inventing source publication", () => {
    expect(schema.contentSources).toBeDefined();
    expect(columns(schema.contentSources)).toEqual(["id", "title", "url", "publisher", "checked_on", "scope", "supports", "subjects"]);
    expect(declaredChecks(schema.contentSources)).toContain("jsonb_array_length");
    for (const column of getTableConfig(schema.contentSources).columns) {
      expect(column.notNull).toBe(true);
      expect(column.hasDefault).toBe(false);
    }
  });

  it("keeps unconstrained numeric nullable, with no popularity or context defaults", () => {
    const popularity = schema.technologiesTable.popularity;
    expect(popularity.getSQLType()).toBe("numeric");
    expect(popularity.notNull).toBe(false);
    expect(popularity.hasDefault).toBe(false);
    expect(popularity.mapFromDriverValue("9007199254740992")).toBe("9007199254740992");
    const checks = declaredChecks(schema.technologiesTable);
    for (const token of ["unmeasured", "measured", "9007199254740991", "trunc", "is null"]) expect(checks).toContain(token);
  });

  it("declares all provenance/capability/rating columns without default metadata", () => {
    const expected = ["scope", "facts", "eligible_roles", "covers", "language_slugs", "score_rationales", "rubric_id", "popularity_context", "legacy_popularity"];
    const config = getTableConfig(schema.technologiesTable);
    for (const name of expected) expect(config.columns.find((column) => column.name === name)).toMatchObject({ hasDefault: false });
    for (const name of ["description", "languages", "use_cases", "tags"]) expect(config.columns.find((column) => column.name === name)?.notNull).toBe(false);
    const checks = declaredChecks(schema.technologiesTable);
    expect(checks).toContain("between 0 and 8");
    expect(checks).toContain("between 1 and 5");
    expect(checks).toContain("beginnerFriendly");
    expect(checks).toContain("costEfficiency");
  });

  it("preserves a canonical published but non-bindable tool with empty eligibleRoles", () => {
    const { input, tool } = catalogOnlyFixture();
    expect(validateReviewedContent(input)).toEqual([]);
    const row = prepareContentForPersistence(input).technologies.find((row) => row.slug === tool.slug);
    expect(row).toMatchObject({ eligibleRoles: [], published: true, popularity: null });
    expect(schema.technologiesTable.eligibleRoles.hasDefault).toBe(false);
  });

  it("preserves omitted optional arrays separately from explicitly empty arrays", () => {
    const { input, tool } = catalogOnlyFixture();
    const omitted = prepareContentForPersistence(input).technologies.find((row) => row.slug === tool.slug);
    expect(omitted).toBeDefined();
    if (!omitted) throw new Error("Missing synthetic technology projection");
    expect(Object.hasOwn(omitted, "covers")).toBe(false);
    expect(Object.hasOwn(omitted, "languageSlugs")).toBe(false);
    tool.eligibleRoles = ["frontend"]; tool.covers = []; tool.languageSlugs = [];
    expect(validateReviewedContent(input)).toEqual([]);
    const explicit = prepareContentForPersistence(input).technologies.find((row) => row.slug === tool.slug);
    expect(explicit).toMatchObject({ covers: [], languageSlugs: [] });
    expect(schema.technologiesTable.covers.notNull).toBe(false);
    expect(schema.technologiesTable.languageSlugs.notNull).toBe(false);
  });

  it("declares version-aligned relational FKs, preserving delete behavior", () => {
    const expected = [
      [schema.technologyRelations, ["source_slug", "target_slug"], ["technologies", "technologies"], ["cascade", "cascade"]],
      [schema.stackItems, ["stack_slug", "technology_slug"], ["stack_templates", "technologies"], ["cascade", "no action"]],
      [schema.compatibilityRulesTable, ["left_slug", "right_slug"], ["technologies", "technologies"], ["cascade", "cascade"]],
      [schema.comparisonItems, ["comparison_slug", "technology_slug"], ["comparison_presets", "technologies"], ["cascade", "no action"]],
      [schema.learningSteps, ["path_slug"], ["learning_paths"], ["cascade"]],
    ] as const;
    for (const [table, endpoints, targets, deletes] of expected) {
      const config = getTableConfig(table);
      expect(config.columns.find((column) => column.name === "content_version")).toMatchObject({ default: 0, notNull: true });
      for (const [offset, endpoint] of endpoints.entries()) {
        const fk = config.foreignKeys.find((key) => key.reference().columns[0].name === endpoint);
        expect(fk).toBeDefined();
        expect(fk?.reference().columns.map((column) => column.name)).toEqual([endpoint, "content_version"]);
        expect(fk?.reference().foreignColumns.map((column) => column.name)).toEqual(["slug", "content_version"]);
        expect(fk && getTableConfig(fk.reference().foreignTable).name).toBe(targets[offset]);
        expect(fk?.onDelete).toBe(deletes[offset]);
      }
    }
  });

  it("keeps authored step identity separate from serial ID and ordering", () => {
    expect(schema.learningSteps.id.getSQLType()).toBe("serial");
    expect(schema.learningSteps.stepKey).toMatchObject({ notNull: false, hasDefault: false });
    expect(schema.learningSteps.description.notNull).toBe(false);
    const config = getTableConfig(schema.learningSteps);
    const uniqueIndexes = config.indexes.filter((index) => index.config.unique);
    expect(uniqueIndexes.map((index) => index.config.name)).toEqual(expect.arrayContaining(["learning_steps_key_uq", "learning_steps_position_uq"]));
    for (const index of uniqueIndexes) {
      expect(index.config.where && dialect.sqlToQuery(index.config.where).sql).toContain('= 1');
    }
    expect(declaredChecks(schema.learningSteps)).toContain("step_key");
    expect(declaredChecks(schema.learningSteps)).toContain("left(");
  });

  it("declares v1 pair/selection/order uniqueness without cleaning legacy duplicates", () => {
    const expected = [
      [schema.stackItems, ["stack_items_technology_uq", "stack_items_position_uq"]],
      [schema.compatibilityRulesTable, ["compatibility_id_uq", "compatibility_pair_uq"]],
      [schema.comparisonItems, ["comparison_items_position_uq"]],
    ] as const;
    for (const [table, names] of expected) {
      const indexes = getTableConfig(table).indexes;
      for (const name of names) {
        const candidate = indexes.find((index) => index.config.name === name);
        expect(candidate?.config.unique).toBe(true);
        expect(candidate?.config.where && dialect.sqlToQuery(candidate.config.where).sql).toContain("= 1");
      }
    }
    const pair = getTableConfig(schema.compatibilityRulesTable).indexes.find((index) => index.config.name === "compatibility_pair_uq");
    const pairSql = pair?.config.columns.filter((column) => is(column, SQL)).map((column) => dialect.sqlToQuery(column).sql).join();
    expect(pairSql).toContain("least(");
    expect(pairSql).toContain("greatest(");
  });

  it("stores remaining reviewed payload and keeps legacy-only fields nullable", () => {
    for (const [table, expected] of [
      [schema.stacks, ["required_roles", "architecture", "compatibility_refs", "tradeoffs", "related_path_slugs"]],
      [schema.compatibilityRulesTable, ["id", "critical", "basis", "checked_on", "scope", "conditions", "evidence_refs"]],
      [schema.comparisons, ["scope", "rationale"]],
      [schema.learningPathsTable, ["prerequisites", "outcomes", "estimated_hours_range", "related_technology_slugs", "related_stack_slugs"]],
      [schema.learningSteps, ["step_key", "objective", "exercise", "technology_slugs", "evidence_refs"]],
    ] as const) {
      expect(columns(table)).toEqual(expect.arrayContaining([...expected]));
      for (const name of expected) expect(getTableConfig(table).columns.find((column) => column.name === name)?.hasDefault).toBe(false);
    }
    for (const name of ["difficulty", "suitable_for", "pros", "cons"]) expect(getTableConfig(schema.stacks).columns.find((column) => column.name === name)?.notNull).toBe(false);
    expect(schema.learningPathsTable.outcome.notNull).toBe(false);
    expect(schema.learningPathsTable.estimatedHours.notNull).toBe(false);
  });

  it("compiles explicit rejection boundaries without SQL parameters or database IO", () => {
    const versioned = [...parents, schema.technologyRelations, schema.stackItems, schema.compatibilityRulesTable, schema.comparisonItems, schema.learningSteps];
    for (const table of versioned) {
      const config = getTableConfig(table);
      const version = config.checks.find((check) => check.name.endsWith("_version_ck"));
      expect(version && dialect.sqlToQuery(version.value).sql).toMatch(/"content_version" in \(0, 1\)/);
      for (const check of config.checks) expect(dialect.sqlToQuery(check.value).params).toEqual([]);
      expect(declaredChecks(table)).toContain("coalesce");
    }
    for (const table of parents) expect(declaredChecks(table)).toMatch(/not .*"published" or .*"content_version" = 1/);
    const popularity = getTableConfig(schema.technologiesTable).checks.find((check) => check.name === "technologies_popularity_ck");
    const expression = popularity && dialect.sqlToQuery(popularity.value).sql;
    expect(expression).toContain('"popularity" >= 0');
    expect(expression).toContain('"popularity" <= 9007199254740991');
    expect(expression).toContain('"popularity" = trunc(');
    for (const table of [schema.stackItems, schema.comparisonItems, schema.learningSteps]) expect(declaredChecks(table)).toContain('"position" >= 0');
    expect(declaredChecks(schema.compatibilityRulesTable)).toContain("'unknown'");
    expect(declaredChecks(schema.compatibilityRulesTable)).toContain("'unresolved'");
    expect(declaredChecks(schema.technologyRelations)).toContain("<>");
    const duration = declaredChecks(schema.learningPathsTable);
    expect(duration).toContain("::numeric > 0");
    expect(duration).toContain("'maximum'");
    expect(duration).not.toContain("trunc(");
  });

  it("leaves canonical URL parsing to the application without narrowing accepted spellings", () => {
    const { input, tool } = catalogOnlyFixture();
    tool.website = "HTTPS://example.test";
    tool.documentation = "https:example.test/docs";
    expect(validateReviewedContent(input)).toEqual([]);
    expect(declaredChecks(schema.technologiesTable)).not.toContain("^https?");
    expect(declaredChecks(schema.contentSources)).not.toContain("^https?");
  });

  it("requires JSON string context fields rather than accepting coerced numbers", () => {
    const checks = declaredChecks(schema.technologiesTable);
    for (const key of ["note", "basis", "measuredOn"]) {
      expect(checks).toContain(`jsonb_typeof("technologies"."popularity_context"->'${key}') = 'string'`);
    }
  });

  it.each([
    { value: 0, valid: true },
    { value: Number.MAX_SAFE_INTEGER, valid: true },
    { value: -1, valid: false },
    { value: 0.5, valid: false },
    { value: Number.MAX_SAFE_INTEGER + 1, valid: false },
    { value: Number.NaN, valid: false },
    { value: Number.POSITIVE_INFINITY, valid: false },
    { value: Number.NEGATIVE_INFINITY, valid: false },
  ])("compares measured popularity $value with the real canonical boundary ($valid)", ({ value, valid }) => {
    const { input, tool } = catalogOnlyFixture();
    tool.popularity = { status: "measured", value, basis: "TEST ONLY synthetic count", measuredOn: "2026-10-15", evidenceRefs: ["fixture-evidence"] };
    const issues = validateReviewedContent(input);
    if (valid) {
      expect(issues).toEqual([]);
      expect(prepareContentForPersistence(input).technologies.find((row) => row.slug === tool.slug)?.popularity).toBe(value);
    } else {
      expect(issues).toContain(`Invalid measured popularity: ${tool.slug}`);
      expect(() => prepareContentForPersistence(input)).toThrow("Invalid reviewed content");
    }
    // Declared SQL bounds are inspected above; these assertions execute JS,
    // and do not establish PostgreSQL rejection of NaN/Infinity/fractions.
  });

  it("retains legacy primary keys and adds only version-1 partial uniqueness", () => {
    for (const [table, expected] of [
      [schema.technologyRelations, ["source_slug", "target_slug", "kind"]],
      [schema.stackItems, ["stack_slug", "role"]],
      [schema.compatibilityRulesTable, ["left_slug", "right_slug"]],
      [schema.comparisonItems, ["comparison_slug", "technology_slug"]],
    ] as const) {
      expect(getTableConfig(table).primaryKeys.map((key) => key.columns.map((column) => column.name))).toEqual([[...expected]]);
    }
    const steps = getTableConfig(schema.learningSteps);
    expect(steps.columns.filter((column) => column.primary).map((column) => column.name)).toEqual(["id"]);
    expect(steps.foreignKeys.find((key) => key.reference().columns[0].name === "technology_slug")?.reference().columns).toHaveLength(1);
  });

  it("declares canonical JSON array bounds without adding sample counts or position ceilings", () => {
    const technology = declaredChecks(schema.technologiesTable);
    for (const [column, minimum, maximum] of [["facts", 1, 16], ["eligible_roles", 0, 8], ["covers", 0, 1], ["language_slugs", 0, 32]] as const) {
      expect(technology).toContain(`jsonb_array_length("technologies"."${column}") between ${minimum} and ${maximum}`);
    }
    expect(declaredChecks(schema.stacks)).toContain('jsonb_array_length("stack_templates"."related_path_slugs") between 0 and 32');
    expect(declaredChecks(schema.learningSteps)).toContain('jsonb_array_length("learning_path_steps"."technology_slugs") between 1 and 2');
    for (const table of [schema.stackItems, schema.comparisonItems, schema.learningSteps]) {
      expect(declaredChecks(table)).not.toMatch(/"position" (?:<=|between)/);
    }
    expect(declaredChecks(schema.categories)).not.toContain("sort_order");
    for (const table of Object.values(schema)) {
      const config = getTableConfig(table);
      for (const check of config.checks) expect(dialect.sqlToQuery(check.value).params).toEqual([]);
      expect(new Set(config.checks.map((check) => check.name)).size).toBe(config.checks.length);
    }
  });

  it("indexes reviewed publication lookups and all relational reverse endpoints", () => {
    for (const table of parents) {
      const config = getTableConfig(table);
      const lookup = config.indexes.find((index) => index.config.name?.endsWith("_public_lookup_idx"));
      expect(lookup?.config.columns.map((column) => "name" in column ? column.name : undefined)).toEqual([
        "content_version", "published", table === schema.learningPathsTable ? "title" : "name",
      ]);
    }
    for (const [table, name, endpoint] of [
      [schema.technologyRelations, "technology_relations_target_idx", "target_slug"],
      [schema.stackItems, "stack_items_technology_idx", "technology_slug"],
      [schema.compatibilityRulesTable, "compatibility_right_idx", "right_slug"],
      [schema.comparisonItems, "comparison_items_technology_idx", "technology_slug"],
    ] as const) {
      const candidate = getTableConfig(table).indexes.find((index) => index.config.name === name);
      expect(candidate?.config.columns.map((column) => "name" in column ? column.name : undefined)).toEqual([endpoint, "content_version"]);
    }
  });
});
