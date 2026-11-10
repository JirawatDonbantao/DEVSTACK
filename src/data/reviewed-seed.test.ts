import { describe, expect, it } from "vitest";
import { validateReviewedContent } from "./content-validation";
import { encodeContentRows, decodeContentRows } from "@/db/content-rows";
import { sampleTechnologies, sampleRubricId } from "./samples/technologies";
import { sampleEvidence } from "./samples/sources";
import { sampleCompatibility } from "./samples/compatibility";
import { sampleStacks, sampleLearningPaths } from "./samples/stacks-and-path";
import { createReviewedSeedContent } from "./reviewed-seed";

describe("S06 seed candidate content without database authorization", () => {
  it("returns only the canonical groups with independently expected identities and counts", () => {
    const content = createReviewedSeedContent();
    expect(Object.keys(content).sort()).toStrictEqual(["rubricId", "sources", "technologies", "compatibility", "stacks", "learningPaths", "comparisonPresets", "relations"].sort());
    expect(content.rubricId).toBe("s06-editorial-v1");
    expect(content.technologies.map((row) => row.slug)).toStrictEqual(["javascript", "typescript", "python", "react", "nextjs", "fastapi", "postgresql", "drizzle", "sqlalchemy", "vercel", "vitest", "tailwindcss"]);
    expect(content.sources).toHaveLength(27);
    expect(content.compatibility).toHaveLength(10);
    expect(content.stacks.map((row) => row.slug)).toStrictEqual(["nextjs-integrated", "react-python-api", "python-api"]);
    expect(content.learningPaths.map((row) => row.slug)).toStrictEqual(["python-api-foundations"]);
    expect(content.comparisonPresets).toStrictEqual([]);
    expect(content.relations).toStrictEqual([]);
  });

  it("retains source metadata, original review dates and unpublished/unmeasured intent", () => {
    const content = createReviewedSeedContent();
    expect(content.sources[0]).toStrictEqual({ id: "javascript-guide", title: "JavaScript introduction", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Introduction", publisher: "Mozilla / MDN", checkedOn: "2026-10-15", scope: "Rolling browser-language guide; no engine version benchmark", supports: "JavaScript supplies language constructs and interacts with browser host objects; server use needs a host runtime.", subjects: ["javascript"] });
    expect(new Set(content.sources.map((row) => row.checkedOn))).toStrictEqual(new Set(["2026-10-15"]));
    const parents = [...content.technologies, ...content.stacks, ...content.learningPaths];
    expect(parents.every((row) => row.reviewStatus === "source-reviewed" && row.publicationStatus === "unpublished" && row.checkedOn === "2026-10-15")).toBe(true);
    expect(content.technologies.every((row) => row.popularity.status === "unmeasured" && row.popularity.note === "No adoption dataset was collected; omit popularity ranking and statistics.")).toBe(true);
    expect(content.compatibility.at(-1)).toMatchObject({ id: "fastapi-sqlalchemy", status: "unknown", basis: "unresolved", critical: true, checkedOn: "2026-10-15" });
  });

  it("retains authored selection order and all eight stable learning-step keys", () => {
    const content = createReviewedSeedContent();
    expect(content.stacks[0].selections).toStrictEqual([{ role: "language", technologySlug: "typescript" }, { role: "frontend", technologySlug: "nextjs" }, { role: "database", technologySlug: "postgresql" }, { role: "orm", technologySlug: "drizzle" }, { role: "deployment", technologySlug: "vercel" }]);
    expect(content.learningPaths[0].steps.map((row) => row.key)).toStrictEqual([
      "python-api-foundations-python-basics", "python-api-foundations-isolated-environment", "python-api-foundations-json-endpoint", "python-api-foundations-type-hints",
      "python-api-foundations-body-validation", "python-api-foundations-dependency-cleanup", "python-api-foundations-endpoint-tests", "python-api-foundations-browser-boundary",
    ]);
    expect(content.learningPaths[0].estimatedHours).toStrictEqual({ minimum: 12, maximum: 20, basis: "editorial-estimate" });
  });

  it("passes canonical validation and the accepted column codec without extra metadata", () => {
    const content = createReviewedSeedContent();
    expect(validateReviewedContent(content)).toStrictEqual([]);
    const rows = encodeContentRows(content);
    expect(rows.stackItems).toHaveLength(10);
    expect(rows.learningSteps).toHaveLength(8);
    expect(rows.technologies.every((row) => row.popularity === null && row.published === false)).toBe(true);
    expect(decodeContentRows(rows)).toStrictEqual(content);
  });

  it("isolates nested caller mutations from authored exports and other factory calls", () => {
    const exports = { rubricId: sampleRubricId, sources: sampleEvidence, technologies: sampleTechnologies, compatibility: sampleCompatibility, stacks: sampleStacks, learningPaths: sampleLearningPaths, comparisonPresets: [], relations: [] };
    const before = structuredClone(exports);
    const content = createReviewedSeedContent();
    const other = createReviewedSeedContent();
    expect(content).toStrictEqual(before);
    Object.assign(content.sources[0], { subjects: ["changed-subject"] });
    Object.assign(content.technologies[0].facts[0], { text: "Changed fact" });
    Object.assign(content.technologies[0].ratings.performance, { rationale: "Changed rationale" });
    Object.assign(content.technologies[4].covers!, { 0: "frontend" });
    Object.assign(content.compatibility[0], { conditions: ["Changed condition"] });
    Object.assign(content.stacks[0].architecture, { explanation: "Changed architecture" });
    Object.assign(content.learningPaths[0].steps[0], { technologySlugs: ["changed-technology"] });
    Object.assign(content.relations, { 0: { sourceSlug: "changed", targetSlug: "changed", kind: "alternative" } });
    expect(exports).toStrictEqual(before);
    expect(other).toStrictEqual(before);
    expect(createReviewedSeedContent()).toStrictEqual(before);
  });
});
