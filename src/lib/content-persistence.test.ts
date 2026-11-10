import { describe, expect, it } from "vitest";
import type { ReviewedContentBundle, ReviewedComparisonPreset } from "@/types/content";
import { prepareContentForPersistence, restoreContentFromPersistence } from "./content-persistence";
import { reviewedContentFixture } from "@/test/fixtures/reviewed-content";
import { technologies as legacyTechnologies } from "@/data/catalog";

describe("reviewed domain / persistence projection, with no database IO", () => {
  it("maps unmeasured to null and reviewed samples to unpublished without mutating input", () => {
    const input = reviewedContentFixture();
    const before = structuredClone(input);
    const rows = prepareContentForPersistence(input);
    expect(rows.technologies.every((row) => row.popularity === null && row.popularityContext.status === "unmeasured" && row.published === false)).toBe(true);
    expect([...rows.stacks, ...rows.learningPaths, ...rows.comparisonPresets].every((row) => row.published === false)).toBe(true);
    expect(input).toEqual(before);
  });
  it("round-trips all S06 fields after JSON serialization, including provenance and unknown compatibility", () => {
    const input = reviewedContentFixture();
    const persisted = JSON.parse(JSON.stringify(prepareContentForPersistence(input)));
    expect(restoreContentFromPersistence(persisted)).toEqual(input);
  });
  it("isolates prepared snapshots from mutations in either direction", () => {
    const input = reviewedContentFixture();
    const rows = prepareContentForPersistence(input);
    const snapshotBefore = structuredClone(rows);
    const originalBefore = structuredClone(input);
    Object.assign(input.sources[0], { supports: "changed after preparation" });
    Object.assign(input.technologies[0].facts[0], { text: "changed after preparation" });
    expect(rows).toEqual(snapshotBefore);
    Object.assign(rows.technologies[1].editorial, { strengths: ["changed snapshot"] });
    Object.assign(rows.compatibility[0], { reason: "changed snapshot" });
    expect(input.technologies[1].editorial).toEqual(originalBefore.technologies[1].editorial);
    expect(input.compatibility[0]).toEqual(originalBefore.compatibility[0]);
  });
  it("isolates restored content from stored rows in either direction", () => {
    const rows = prepareContentForPersistence(reviewedContentFixture());
    const restored = restoreContentFromPersistence(rows);
    const before = structuredClone(restored);
    const rowsBefore = structuredClone(rows);
    Object.assign(rows.sources[0], { supports: "changed stored row" });
    expect(restored).toEqual(before);
    Object.assign(restored.technologies[0].facts[0], { text: "changed restored content" });
    expect(rows.technologies[0].facts).toEqual(rowsBefore.technologies[0].facts);
  });
  it("keeps a synthetic measured zero with its measurement basis/date/evidence", () => {
    const input = reviewedContentFixture();
    const source = { ...input.sources[0], id: "test-count", url: "https://example.test/count", supports: "Synthetic test count only", subjects: ["javascript"] };
    const popularity = { status: "measured" as const, value: 0, basis: "TEST ONLY synthetic count; no real adoption assertion", measuredOn: "2026-10-15", evidenceRefs: ["test-count"] };
    const measured: ReviewedContentBundle = { ...input, sources: [...input.sources, source], technologies: input.technologies.map((technology, index) => index === 0 ? { ...technology, popularity } : technology) };
    const rows = prepareContentForPersistence(measured);
    expect(rows.technologies[0].popularity).toBe(0);
    expect(rows.technologies[1].popularity).toBeNull();
    expect(restoreContentFromPersistence(rows)).toEqual(measured);
  });
  it("preserves authored keys through title edits/reordering while positions change", () => {
    const input = reviewedContentFixture();
    const edited = { ...input, learningPaths: input.learningPaths.map((path) => ({ ...path, steps: [...path.steps].reverse().map((step) => ({ ...step, title: `Edited: ${step.title}` })) })) };
    const before = prepareContentForPersistence(input);
    const after = prepareContentForPersistence(edited);
    expect(new Set(after.learningSteps.map((step) => step.key))).toEqual(new Set(before.learningSteps.map((step) => step.key)));
    expect(after.learningSteps[0].position).toBe(0);
    expect(after.learningSteps[0].key).toBe(before.learningSteps.at(-1)?.key);
    expect(restoreContentFromPersistence({ ...after, learningSteps: [...after.learningSteps].reverse() })).toEqual(edited);
  });
  it("preserves ordered comparison items and directed relations", () => {
    const input = reviewedContentFixture();
    const comparison: ReviewedComparisonPreset = { slug: "sample-languages", name: "Language context", scope: "Synthetic grouping", rationale: "Compare learning requirements", checkedOn: "2026-10-15", reviewStatus: "source-reviewed", publicationStatus: "unpublished", items: ["python", "javascript"] };
    const withRelations: ReviewedContentBundle = { ...input, comparisonPresets: [comparison], relations: [{ sourceSlug: "react", targetSlug: "nextjs", kind: "alternative" }] };
    const rows = prepareContentForPersistence(withRelations);
    expect(rows.comparisonItems.map((item) => item.technologySlug)).toEqual(["python", "javascript"]);
    expect(restoreContentFromPersistence(rows)).toEqual(withRelations);
  });
  it("rejects legacy drafts and invalid publication before preparing any write plan", () => {
    const input = reviewedContentFixture();
    expect(() => prepareContentForPersistence({ ...input, technologies: legacyTechnologies } as unknown as ReviewedContentBundle)).toThrow();
    expect(() => prepareContentForPersistence({ ...input, stacks: input.stacks.map((stack) => ({ ...stack, publicationStatus: "published" })) })).toThrow();
  });
  it("rejects orphan/duplicate/negative-position rows rather than silently dropping them", () => {
    const rows = prepareContentForPersistence(reviewedContentFixture());
    expect(() => restoreContentFromPersistence({ ...rows, learningSteps: [...rows.learningSteps, { ...rows.learningSteps[0], pathSlug: "missing" }] })).toThrow();
    expect(() => restoreContentFromPersistence({ ...rows, stackItems: [...rows.stackItems, rows.stackItems[0]] })).toThrow();
    expect(() => restoreContentFromPersistence({ ...rows, comparisonItems: [{ comparisonSlug: "missing", technologySlug: "python", position: -1 }] })).toThrow();
  });
  it("rejects inconsistent nullable popularity, version, publication or rubric metadata", () => {
    const rows = prepareContentForPersistence(reviewedContentFixture());
    for (const change of [{ popularity: 0 }, { contentVersion: 0 }, { published: "false" }, { rubricId: "wrong" }]) {
      const invalid = { ...rows, technologies: rows.technologies.map((row, index) => index === 0 ? { ...row, ...change } : row) };
      expect(() => restoreContentFromPersistence(invalid as unknown as typeof rows)).toThrow();
    }
  });
});
