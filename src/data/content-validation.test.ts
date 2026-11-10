import { describe, expect, it } from "vitest";
import { validateReviewedContent } from "./content-validation";
import { reviewedContentFixture as reviewedFixture } from "@/test/fixtures/reviewed-content";
import { technologies as legacyTechnologies } from "./catalog";

const measurement = { status: "measured" as const, value: 0, basis: "TEST ONLY: synthetic item count, not an adoption statistic", measuredOn: "2026-10-15", evidenceRefs: ["test-count"] };
const measurementSource = { id: "test-count", title: "Synthetic test count", publisher: "Test fixture", url: "https://example.test/count", checkedOn: "2026-10-15", scope: "Synthetic contract proof only", supports: "Synthetic zero count for validation", subjects: ["javascript"] };

describe("canonical reviewed content boundary", () => {
  it("accepts S06 through an explicit rubric/empty-preset/relation context", () => {
    expect(validateReviewedContent(reviewedFixture())).toEqual([]);
  });
  it("does not hard-code the sample's stack/path counts into the canonical contract", () => {
    expect(validateReviewedContent({ ...reviewedFixture(), stacks: [], learningPaths: [] })).toEqual([]);
  });
  it("distinguishes a measured zero with basis/date/evidence from unmeasured", () => {
    const input = reviewedFixture();
    expect(validateReviewedContent({ ...input, sources: [...input.sources, measurementSource], technologies: input.technologies.map((technology, index) => index === 0 ? { ...technology, popularity: measurement } : technology) })).toEqual([]);
  });
  it.each([5, null, { status: "measured", value: 3 }, { ...measurement, value: NaN }, { status: "unmeasured", note: "Unknown", value: 0 }])("rejects unproven/invalid popularity rather than inventing measurement", (popularity) => {
    const input = reviewedFixture();
    expect(validateReviewedContent({ ...input, technologies: input.technologies.map((technology, index) => index === 0 ? { ...technology, popularity } : technology) }).length).toBeGreaterThan(0);
  });
  it("rejects missing rubric context and legacy draft records", () => {
    expect(validateReviewedContent({ ...reviewedFixture(), rubricId: undefined })).toContain("Missing or invalid rubric id");
    expect(validateReviewedContent({ ...reviewedFixture(), technologies: legacyTechnologies }).length).toBeGreaterThan(0);
  });
  it("keeps reviewed and published distinct and rejects published parents linking drafts", () => {
    const input = reviewedFixture();
    expect(validateReviewedContent({ ...input, stacks: input.stacks.map((stack, index) => index === 0 ? { ...stack, publicationStatus: "published" } : stack) }).some((issue) => issue.includes("Published stack references unpublished technology"))).toBe(true);
    expect(validateReviewedContent({ ...input, learningPaths: input.learningPaths.map((path) => ({ ...path, publicationStatus: "published" })) }).some((issue) => issue.includes("Published path references unpublished"))).toBe(true);
  });
  it("validates ordered comparison presets and their publication references", () => {
    const preset = { slug: "sample-languages", name: "Language context", scope: "Synthetic grouping", rationale: "Compare learning requirements", reviewStatus: "source-reviewed", checkedOn: "2026-10-15", publicationStatus: "unpublished", items: ["javascript", "python"] };
    expect(validateReviewedContent({ ...reviewedFixture(), comparisonPresets: [preset] })).toEqual([]);
    expect(validateReviewedContent({ ...reviewedFixture(), comparisonPresets: [{ ...preset, items: ["python", "python"] }] }).some((issue) => issue.includes("comparison"))).toBe(true);
    expect(validateReviewedContent({ ...reviewedFixture(), comparisonPresets: [{ ...preset, publicationStatus: "published" }] }).some((issue) => issue.includes("Published comparison"))).toBe(true);
  });
  it("rejects self/duplicate/unknown/invalid-kind directed technology relations", () => {
    for (const relations of [
      [{ sourceSlug: "react", targetSlug: "react", kind: "works_with" }],
      [{ sourceSlug: "react", targetSlug: "missing", kind: "works_with" }],
      [{ sourceSlug: "react", targetSlug: "nextjs", kind: "invented" }],
      [{ sourceSlug: "react", targetSlug: "nextjs", kind: "alternative" }, { sourceSlug: "react", targetSlug: "nextjs", kind: "alternative" }],
    ]) expect(validateReviewedContent({ ...reviewedFixture(), relations }).some((issue) => issue.includes("relation"))).toBe(true);
  });
  it.each([1.5, Number.MAX_SAFE_INTEGER + 1])("rejects measurement values outside safe integer-count storage", (value) => {
    const input = reviewedFixture();
    expect(validateReviewedContent({ ...input, sources: [...input.sources, measurementSource], technologies: input.technologies.map((technology, index) => index === 0 ? { ...technology, popularity: { ...measurement, value } } : technology) })).toContain("Invalid measured popularity: javascript");
  });
  it("rejects unknown/poisoned fields instead of persisting unbounded hidden payloads", () => {
    const input = reviewedFixture();
    const poisoned = JSON.parse('{"__proto__":{"polluted":true},"hiddenPayload":"unreviewed"}');
    expect(validateReviewedContent({ ...input, hiddenPayload: "unreviewed" }).some((issue) => issue.includes("Unknown"))).toBe(true);
    expect(validateReviewedContent({ ...input, technologies: input.technologies.map((technology, index) => index === 0 ? { ...technology, ...poisoned } : technology) }).some((issue) => issue.includes("Unknown"))).toBe(true);
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });
  it.each(["javascript:alert(1)", "file:///tmp/catalog", "data:text/html,test", "https://user:fixture@example.test"]) ("rejects unsafe resource protocol/credentials", (url) => {
    const input = reviewedFixture();
    expect(validateReviewedContent({ ...input, sources: input.sources.map((source, index) => index === 0 ? { ...source, url } : source) }).length).toBeGreaterThan(0);
  });
  it("rejects oversized collections and malformed nested JSON without coercion errors", () => {
    const input = reviewedFixture();
    for (const invalid of [
      { ...input, technologies: Array.from({ length: 1001 }, () => input.technologies[0]) },
      { ...input, compatibility: [{ ...input.compatibility[0], leftSlug: { toString: null }, basis: { toString: null } }] },
      { ...input, technologies: [{ ...input.technologies[0], facts: [{ text: { toString: null }, evidenceRefs: ["missing"] }] }] },
      { ...input, technologies: input.technologies.map((technology, index) => index === 0 ? { ...technology, summary: "x".repeat(2001) } : technology) },
    ]) {
      expect(() => validateReviewedContent(invalid)).not.toThrow();
      expect(validateReviewedContent(invalid).length).toBeGreaterThan(0);
    }
  });
});
