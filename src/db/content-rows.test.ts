import { describe, expect, it } from "vitest";
import type { ReviewedContentBundle } from "@/types/content";
import { reviewedContentFixture } from "@/test/fixtures/reviewed-content";
import { decodeContentRows, encodeContentRows, type ContentRows } from "./content-rows";

// TEST ONLY. These two literal fixtures are independent of both codec functions.
function authoredContent(): ReviewedContentBundle {
  return {
    rubricId: "test-rubric",
    sources: [{ id: "test-source", title: "Synthetic reference", url: "https://example.test/reference", publisher: "Test publisher", checkedOn: "2026-10-25", scope: "TEST ONLY scope", supports: "Synthetic claims only", subjects: ["test-lang", "test-app", "test-lang"] }],
    technologies: [
      {
        slug: "test-lang", name: "Test language", category: "language", eligibleRoles: ["language"],
        summary: "Synthetic language summary", difficulty: "beginner", website: "https://example.test/lang", documentation: "https://example.test/lang/docs", scope: "Language test scope",
        popularity: { status: "unmeasured", note: "TEST ONLY no measurement" },
        facts: [{ text: "Synthetic language fact", evidenceRefs: ["test-source"] }],
        editorial: { bestFor: ["Practice"], notIdealFor: ["Real recommendations"], strengths: ["Test clarity"], weaknesses: ["Synthetic only"] },
        ratings: {
          beginnerFriendly: { score: 1, rationale: "Test beginner rationale" }, performance: { score: 2, rationale: "Test performance rationale" },
          scalability: { score: 3, rationale: "Test scaling rationale" }, seo: { score: 4, rationale: "Test SEO rationale" },
          realtime: { score: 5, rationale: "Test realtime rationale" }, developmentSpeed: { score: 1, rationale: "Test speed rationale" },
          ecosystem: { score: 2, rationale: "Test ecosystem rationale" }, costEfficiency: { score: 3, rationale: "Test cost rationale" },
        },
        reviewStatus: "source-reviewed", publicationStatus: "unpublished", checkedOn: "2026-10-25",
      },
      {
        slug: "test-app", name: "Test application", category: "fullstack", eligibleRoles: ["frontend"], covers: ["backend"], languageSlugs: ["test-lang"],
        summary: "Synthetic app summary", difficulty: "advanced", website: "https://example.test/app", documentation: "https://example.test/app/docs", scope: "App test scope",
        popularity: { status: "measured", value: 0, basis: "TEST ONLY count in this fixture", measuredOn: "2026-10-24", evidenceRefs: ["test-source"] },
        facts: [{ text: "Synthetic app fact", evidenceRefs: ["test-source"] }],
        editorial: { bestFor: ["App practice"], notIdealFor: ["Production advice"], strengths: ["Fixture coverage"], weaknesses: ["No real claim"] },
        ratings: {
          beginnerFriendly: { score: 5, rationale: "App beginner rationale" }, performance: { score: 4, rationale: "App performance rationale" },
          scalability: { score: 3, rationale: "App scaling rationale" }, seo: { score: 2, rationale: "App SEO rationale" },
          realtime: { score: 1, rationale: "App realtime rationale" }, developmentSpeed: { score: 5, rationale: "App speed rationale" },
          ecosystem: { score: 4, rationale: "App ecosystem rationale" }, costEfficiency: { score: 3, rationale: "App cost rationale" },
        },
        reviewStatus: "source-reviewed", publicationStatus: "unpublished", checkedOn: "2026-10-23",
      },
    ],
    compatibility: [{ id: "test-pair", leftSlug: "test-app", rightSlug: "test-lang", status: "needs-configuration", critical: true, reason: "TEST ONLY configure the fixture", evidenceRefs: ["test-source"], checkedOn: "2026-10-22", basis: "inferred", scope: "Synthetic pair scope", conditions: ["Test condition", "Test condition"] }],
    relations: [{ sourceSlug: "test-app", targetSlug: "test-lang", kind: "works_with" }],
    stacks: [{
      slug: "test-stack", name: "Synthetic stack", description: "TEST ONLY integrated stack", rationale: "Exercise the mapping",
      selections: [{ role: "frontend", technologySlug: "test-app" }, { role: "language", technologySlug: "test-lang" }], requiredRoles: ["language", "frontend", "backend"],
      architecture: { kind: "integrated", languageRole: "frontend", explanation: "Synthetic app covers the backend" }, compatibilityRefs: ["test-pair"], tradeoffs: ["No production meaning"], relatedPathSlugs: ["test-path"],
      reviewStatus: "source-reviewed", publicationStatus: "unpublished", checkedOn: "2026-10-21",
    }],
    learningPaths: [{
      slug: "test-path", title: "Synthetic path", description: "TEST ONLY six steps", difficulty: "intermediate", prerequisites: ["Test prerequisite"], outcomes: ["Test outcome"],
      estimatedHours: { minimum: 0.5, maximum: 2.75, basis: "editorial-estimate" }, relatedTechnologySlugs: ["test-app", "test-lang"], relatedStackSlugs: ["test-stack"],
      steps: [
        { key: "test-path-read", title: "Read", objective: "Read the example", exercise: "Inspect fixture", technologySlugs: ["test-lang"], evidenceRefs: ["test-source"] },
        { key: "test-path-plan", title: "Plan", objective: "Plan the example", exercise: "Sketch fixture", technologySlugs: ["test-app", "test-lang"], evidenceRefs: ["test-source"] },
        { key: "test-path-build", title: "Build", objective: "Build the example", exercise: "Write fixture", technologySlugs: ["test-app"], evidenceRefs: ["test-source"] },
        { key: "test-path-check", title: "Check", objective: "Check the example", exercise: "Check fixture", technologySlugs: ["test-lang", "test-app"], evidenceRefs: ["test-source"] },
        { key: "test-path-test", title: "Test", objective: "Test the example", exercise: "Test fixture", technologySlugs: ["test-app"], evidenceRefs: ["test-source"] },
        { key: "test-path-reflect", title: "Reflect", objective: "Reflect on example", exercise: "Explain fixture", technologySlugs: ["test-lang"], evidenceRefs: ["test-source"] },
      ],
      reviewStatus: "source-reviewed", publicationStatus: "unpublished", checkedOn: "2026-10-20",
    }],
    comparisonPresets: [{ slug: "test-comparison", name: "Synthetic comparison", scope: "TEST ONLY comparison scope", rationale: "Exercise item ordering", items: ["test-app", "test-lang"], reviewStatus: "source-reviewed", publicationStatus: "unpublished", checkedOn: "2026-10-19" }],
  };
}

function columnRows(): ContentRows {
  return {
    rubricId: "test-rubric",
    sources: [{ id: "test-source", title: "Synthetic reference", url: "https://example.test/reference", publisher: "Test publisher", checkedOn: "2026-10-25", scope: "TEST ONLY scope", supports: "Synthetic claims only", subjects: ["test-lang", "test-app", "test-lang"] }],
    technologies: [
      {
        slug: "test-lang", name: "Test language", categorySlug: "language", eligibleRoles: ["language"], covers: null, languageSlugs: null,
        shortDescription: "Synthetic language summary", difficulty: "beginner", website: "https://example.test/lang", documentation: "https://example.test/lang/docs", scope: "Language test scope",
        popularity: null, popularityContext: { status: "unmeasured", note: "TEST ONLY no measurement" },
        facts: [{ text: "Synthetic language fact", evidenceRefs: ["test-source"] }],
        bestFor: ["Practice"], notIdealFor: ["Real recommendations"], strengths: ["Test clarity"], weaknesses: ["Synthetic only"],
        scores: { beginnerFriendly: 1, performance: 2, scalability: 3, seo: 4, realtime: 5, developmentSpeed: 1, ecosystem: 2, costEfficiency: 3 },
        scoreRationales: { beginnerFriendly: "Test beginner rationale", performance: "Test performance rationale", scalability: "Test scaling rationale", seo: "Test SEO rationale", realtime: "Test realtime rationale", developmentSpeed: "Test speed rationale", ecosystem: "Test ecosystem rationale", costEfficiency: "Test cost rationale" },
        rubricId: "test-rubric", contentVersion: 1, reviewStatus: "source-reviewed", published: false, reviewedOn: "2026-10-25",
      },
      {
        slug: "test-app", name: "Test application", categorySlug: "fullstack", eligibleRoles: ["frontend"], covers: ["backend"], languageSlugs: ["test-lang"],
        shortDescription: "Synthetic app summary", difficulty: "advanced", website: "https://example.test/app", documentation: "https://example.test/app/docs", scope: "App test scope",
        popularity: "0", popularityContext: { status: "measured", basis: "TEST ONLY count in this fixture", measuredOn: "2026-10-24", evidenceRefs: ["test-source"] },
        facts: [{ text: "Synthetic app fact", evidenceRefs: ["test-source"] }],
        bestFor: ["App practice"], notIdealFor: ["Production advice"], strengths: ["Fixture coverage"], weaknesses: ["No real claim"],
        scores: { beginnerFriendly: 5, performance: 4, scalability: 3, seo: 2, realtime: 1, developmentSpeed: 5, ecosystem: 4, costEfficiency: 3 },
        scoreRationales: { beginnerFriendly: "App beginner rationale", performance: "App performance rationale", scalability: "App scaling rationale", seo: "App SEO rationale", realtime: "App realtime rationale", developmentSpeed: "App speed rationale", ecosystem: "App ecosystem rationale", costEfficiency: "App cost rationale" },
        rubricId: "test-rubric", contentVersion: 1, reviewStatus: "source-reviewed", published: false, reviewedOn: "2026-10-23",
      },
    ],
    compatibility: [{ id: "test-pair", leftSlug: "test-app", rightSlug: "test-lang", status: "needs-configuration", critical: true, note: "TEST ONLY configure the fixture", evidenceRefs: ["test-source"], checkedOn: "2026-10-22", basis: "inferred", scope: "Synthetic pair scope", conditions: ["Test condition", "Test condition"], contentVersion: 1 }],
    relations: [{ sourceSlug: "test-app", targetSlug: "test-lang", kind: "works_with", contentVersion: 1 }],
    stacks: [{ slug: "test-stack", name: "Synthetic stack", description: "TEST ONLY integrated stack", rationale: "Exercise the mapping", requiredRoles: ["language", "frontend", "backend"], architecture: { kind: "integrated", languageRole: "frontend", explanation: "Synthetic app covers the backend" }, compatibilityRefs: ["test-pair"], tradeoffs: ["No production meaning"], relatedPathSlugs: ["test-path"], contentVersion: 1, reviewStatus: "source-reviewed", published: false, reviewedOn: "2026-10-21" }],
    stackItems: [{ stackSlug: "test-stack", role: "frontend", technologySlug: "test-app", position: 0, contentVersion: 1 }, { stackSlug: "test-stack", role: "language", technologySlug: "test-lang", position: 1, contentVersion: 1 }],
    learningPaths: [{ slug: "test-path", title: "Synthetic path", description: "TEST ONLY six steps", difficulty: "intermediate", prerequisites: ["Test prerequisite"], outcomes: ["Test outcome"], estimatedHoursRange: { minimum: 0.5, maximum: 2.75, basis: "editorial-estimate" }, relatedTechnologySlugs: ["test-app", "test-lang"], relatedStackSlugs: ["test-stack"], contentVersion: 1, reviewStatus: "source-reviewed", published: false, reviewedOn: "2026-10-20" }],
    learningSteps: [
      { pathSlug: "test-path", stepKey: "test-path-read", title: "Read", objective: "Read the example", exercise: "Inspect fixture", technologySlugs: ["test-lang"], evidenceRefs: ["test-source"], position: 0, contentVersion: 1 },
      { pathSlug: "test-path", stepKey: "test-path-plan", title: "Plan", objective: "Plan the example", exercise: "Sketch fixture", technologySlugs: ["test-app", "test-lang"], evidenceRefs: ["test-source"], position: 1, contentVersion: 1 },
      { pathSlug: "test-path", stepKey: "test-path-build", title: "Build", objective: "Build the example", exercise: "Write fixture", technologySlugs: ["test-app"], evidenceRefs: ["test-source"], position: 2, contentVersion: 1 },
      { pathSlug: "test-path", stepKey: "test-path-check", title: "Check", objective: "Check the example", exercise: "Check fixture", technologySlugs: ["test-lang", "test-app"], evidenceRefs: ["test-source"], position: 3, contentVersion: 1 },
      { pathSlug: "test-path", stepKey: "test-path-test", title: "Test", objective: "Test the example", exercise: "Test fixture", technologySlugs: ["test-app"], evidenceRefs: ["test-source"], position: 4, contentVersion: 1 },
      { pathSlug: "test-path", stepKey: "test-path-reflect", title: "Reflect", objective: "Reflect on example", exercise: "Explain fixture", technologySlugs: ["test-lang"], evidenceRefs: ["test-source"], position: 5, contentVersion: 1 },
    ],
    comparisonPresets: [{ slug: "test-comparison", name: "Synthetic comparison", scope: "TEST ONLY comparison scope", rationale: "Exercise item ordering", contentVersion: 1, reviewStatus: "source-reviewed", published: false, reviewedOn: "2026-10-19" }],
    comparisonItems: [{ comparisonSlug: "test-comparison", technologySlug: "test-app", position: 0, contentVersion: 1 }, { comparisonSlug: "test-comparison", technologySlug: "test-lang", position: 1, contentVersion: 1 }],
  };
}

describe("reviewed content column codec without database IO", () => {
  it("encodes every authored group to independently specified column values", () => {
    expect(encodeContentRows(authoredContent())).toStrictEqual(columnRows());
  });
  it("decodes independently specified rows to every expected canonical field", () => {
    expect(decodeContentRows(columnRows())).toStrictEqual(authoredContent());
  });

  it("distinguishes optional NULL/omission from explicit empty arrays", () => {
    const input = authoredContent();
    Object.assign(input.technologies[0], { eligibleRoles: [] });
    Object.assign(input.technologies[1], { covers: [], languageSlugs: [] });
    const encoded = encodeContentRows({ ...input, stacks: [], learningPaths: [] });
    expect(encoded.technologies[0].eligibleRoles).toStrictEqual([]);
    expect(encoded.technologies[1]).toMatchObject({ covers: [], languageSlugs: [] });
    const rows = columnRows();
    Object.assign(rows.technologies[0], { eligibleRoles: [] });
    Object.assign(rows.technologies[1], { covers: [], languageSlugs: [] });
    const decoded = decodeContentRows({ ...rows, stacks: [], stackItems: [], learningPaths: [], learningSteps: [] });
    expect(decoded.technologies[0].eligibleRoles).toStrictEqual([]);
    expect(decoded.technologies[1]).toMatchObject({ covers: [], languageSlugs: [] });
    expect(decodeContentRows(columnRows()).technologies[0]).not.toHaveProperty("covers");
    expect(decodeContentRows(columnRows()).technologies[0]).not.toHaveProperty("languageSlugs");
  });

  it("encodes MAX_SAFE_INTEGER as exact decimal text and keeps unmeasured NULL", () => {
    const input = authoredContent();
    Object.assign(input.technologies[1].popularity, { value: Number.MAX_SAFE_INTEGER });
    const encoded = encodeContentRows(input);
    expect(encoded.technologies[1].popularity).toBe("9007199254740991");
    expect(encoded.technologies[0].popularity).toBeNull();
  });

  it.each([["0", 0], ["0.000", 0], ["0000", 0], ["001.00", 1], ["9007199254740991", 9007199254740991], ["9007199254740991.000", 9007199254740991]] as const)("decodes exact integer text %s", (value, expected) => {
    const rows = columnRows();
    Object.assign(rows.technologies[1], { popularity: value });
    expect(decodeContentRows(rows).technologies[1].popularity).toStrictEqual({ status: "measured", value: expected, basis: "TEST ONLY count in this fixture", measuredOn: "2026-10-24", evidenceRefs: ["test-source"] });
  });

  it.each(["1.1", "9007199254740991.000000000000001", "9007199254740992", "-1", "-0", "+1", "1e3", "NaN", "Infinity", "", " ", "1.", ".0", "0x10", "1\n", "1\r", 0, NaN, Infinity, undefined])("rejects invalid/unsafe numeric column %j before lossy coercion", (value) => {
    const rows = columnRows();
    Object.assign(rows.technologies[1], { popularity: value });
    expect(() => decodeContentRows(rows)).toThrow();
  });

  it.each([
    { popularity: "0" }, { popularityContext: null }, { covers: undefined }, { languageSlugs: undefined },
    { scoreRationales: null }, { facts: null }, { eligibleRoles: null }, { bestFor: null },
    { rubricId: "other-rubric" }, { categorySlug: "unknown" }, { difficulty: "unknown" },
  ])("rejects inconsistent or missing technology columns %j", (change) => {
    const rows = columnRows();
    Object.assign(rows.technologies[0], change);
    expect(() => decodeContentRows(rows)).toThrow();
  });

  it("rejects measured NULL and a hidden scalar inside popularity_context", () => {
    const rows = columnRows();
    Object.assign(rows.technologies[1], { popularity: null });
    expect(() => decodeContentRows(rows)).toThrow();
    const hidden = columnRows();
    Object.assign(hidden.technologies[1].popularityContext!, { value: 123 });
    expect(() => decodeContentRows(hidden)).toThrow();
  });

  it.each(["technologies", "stacks", "learningPaths", "comparisonPresets"] as const)("rejects invalid review/publication/date columns in %s", (table) => {
    for (const change of [{ contentVersion: 0 }, { contentVersion: 2 }, { reviewStatus: null }, { reviewStatus: "draft" }, { published: "false" }, { published: undefined }, { reviewedOn: null }, { reviewedOn: "2026-02-30" }]) {
      const rows = columnRows();
      Object.assign(rows[table][0], change);
      expect(() => decodeContentRows(rows)).toThrow();
    }
  });

  it.each(["compatibility", "relations", "stackItems", "learningSteps", "comparisonItems"] as const)("rejects version-0 children/edges in %s", (table) => {
    const rows = columnRows();
    Object.assign(rows[table][0], { contentVersion: 0 });
    expect(() => decodeContentRows(rows)).toThrow();
  });

  it("restores positioned order and authored keys from shuffled child rows", () => {
    const rows = columnRows();
    const shuffled = { ...rows, learningSteps: [...rows.learningSteps].reverse(), stackItems: [...rows.stackItems].reverse(), comparisonItems: [...rows.comparisonItems].reverse() };
    expect(decodeContentRows(shuffled)).toStrictEqual(authoredContent());
  });

  it.each([{ pathSlug: "missing" }, { position: -1 }, { position: 0.5 }, { position: Number.MAX_SAFE_INTEGER + 1 }, { stepKey: null }, { stepKey: "wrong-prefix" }])("rejects invalid positioned step columns %j", (change) => {
    const rows = columnRows();
    Object.assign(rows.learningSteps[0], change);
    expect(() => decodeContentRows(rows)).toThrow();
  });

  it("rejects duplicate positions/keys and orphan stack/comparison items", () => {
    const positions = columnRows();
    Object.assign(positions.learningSteps[1], { position: 0 });
    expect(() => decodeContentRows(positions)).toThrow();
    const keys = columnRows();
    Object.assign(keys.learningSteps[1], { stepKey: "test-path-read" });
    expect(() => decodeContentRows(keys)).toThrow();
    const comparisons = columnRows();
    Object.assign(comparisons.comparisonItems[1], { position: 0 });
    expect(() => decodeContentRows(comparisons)).toThrow();
    const orphan = columnRows();
    Object.assign(orphan.comparisonItems[0], { comparisonSlug: "missing" });
    expect(() => decodeContentRows(orphan)).toThrow();
    const stack = columnRows();
    Object.assign(stack.stackItems[0], { stackSlug: "missing" });
    expect(() => decodeContentRows(stack)).toThrow();
  });

  it("keeps ISO text and explicit published intent without date conversion", () => {
    const input = authoredContent();
    for (const parent of [...input.technologies, ...input.stacks, ...input.learningPaths, ...input.comparisonPresets]) Object.assign(parent, { publicationStatus: "published", checkedOn: "0000-02-29" });
    const encoded = encodeContentRows(input);
    expect(encoded.technologies[0].published).toBe(true);
    expect(encoded.technologies[0].reviewedOn).toBe("0000-02-29");
    const rows = columnRows();
    for (const parent of [...rows.technologies, ...rows.stacks, ...rows.learningPaths, ...rows.comparisonPresets]) Object.assign(parent, { published: true, reviewedOn: "0000-02-29" });
    expect(decodeContentRows(rows).learningPaths[0]).toMatchObject({ publicationStatus: "published", checkedOn: "0000-02-29" });
  });

  it("preserves unresolved compatibility outside a stack", () => {
    const rows = columnRows();
    Object.assign(rows.compatibility[0], { status: "unknown", basis: "unresolved", critical: false });
    const decoded = decodeContentRows({ ...rows, stacks: [], stackItems: [], learningPaths: [], learningSteps: [] });
    expect(decoded.compatibility[0]).toStrictEqual({ id: "test-pair", leftSlug: "test-app", rightSlug: "test-lang", status: "unknown", critical: false, reason: "TEST ONLY configure the fixture", evidenceRefs: ["test-source"], checkedOn: "2026-10-22", basis: "unresolved", scope: "Synthetic pair scope", conditions: ["Test condition", "Test condition"] });
  });

  it("rejects broken evidence, compatibility and publication through canonical validation", () => {
    const evidence = columnRows();
    Object.assign(evidence.technologies[0].facts![0], { evidenceRefs: ["missing"] });
    expect(() => decodeContentRows(evidence)).toThrow();
    const pair = columnRows();
    Object.assign(pair.compatibility[0], { basis: "unresolved" });
    expect(() => decodeContentRows(pair)).toThrow();
    const publication = columnRows();
    Object.assign(publication.stacks[0], { published: true });
    expect(() => decodeContentRows(publication)).toThrow();
    const authored = authoredContent();
    Object.assign(authored.technologies[0], { ratings: {}, unknownField: "unreviewed" });
    expect(() => encodeContentRows(authored)).toThrow();
  });

  it("returns detached nested data in both directions without mutating inputs", () => {
    const input = authoredContent();
    const original = structuredClone(input);
    const encoded = encodeContentRows(input);
    expect(input).toStrictEqual(original);
    Object.assign(input.sources[0], { subjects: ["changed"] });
    expect(encoded.sources[0].subjects).toStrictEqual(["test-lang", "test-app", "test-lang"]);
    Object.assign(encoded.technologies[0].facts![0], { text: "Changed encoded fact" });
    expect(input.technologies[0].facts[0].text).toBe("Synthetic language fact");

    const rows = columnRows();
    const before = structuredClone(rows);
    const decoded = decodeContentRows(rows);
    expect(rows).toStrictEqual(before);
    Object.assign(rows.learningSteps[1], { technologySlugs: ["changed"] });
    expect(decoded.learningPaths[0].steps[1].technologySlugs).toStrictEqual(["test-app", "test-lang"]);
    Object.assign(decoded.stacks[0].architecture, { explanation: "Changed decoded explanation" });
    expect(rows.stacks[0].architecture!.explanation).toBe("Synthetic app covers the backend");
  });

  it("excludes storage-only identities/archives and never invents taxonomy labels", () => {
    const encoded = encodeContentRows(authoredContent());
    expect(encoded).not.toHaveProperty("categories");
    expect(encoded.technologies[0]).not.toHaveProperty("updatedAt");
    expect(encoded.technologies[0]).not.toHaveProperty("legacyPopularity");
    expect(encoded.technologies[0]).not.toHaveProperty("description");
    expect(encoded.learningSteps[0]).not.toHaveProperty("id");
    expect(encoded.learningSteps[0]).not.toHaveProperty("technologySlug");
    const rows = columnRows();
    Object.assign(rows.technologies[0], { description: "Legacy prose", legacyPopularity: 3, updatedAt: new Date("2020-01-01T00:00:00Z") });
    Object.assign(rows.learningSteps[0], { id: 501, description: "Legacy step", technologySlug: "test-lang" });
    expect(decodeContentRows(rows)).toStrictEqual(authoredContent());
    expect(rows.learningSteps[0]).toHaveProperty("id", 501);
  });

  it("also round-trips the accepted S06 samples without publishing or measuring drafts", () => {
    const authored = reviewedContentFixture();
    const encoded = encodeContentRows(authored);
    expect(encoded.technologies.every((row) => row.popularity === null && row.published === false)).toBe(true);
    expect(decodeContentRows(encoded)).toStrictEqual(authored);
  });
});
