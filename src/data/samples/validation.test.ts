import { describe, expect, it } from "vitest";
import { scoreKeys } from "@/types/domain";
import { validateSampleTechnologies } from "./validation";
import { sampleTechnologies } from "./technologies";
import { sampleEvidence } from "./sources";

const evidence = [{ id: "language-guide", title: "Author guide", url: "https://example.test/guide", publisher: "Test author", checkedOn: "2026-10-15", scope: "Test-only source", supports: "A test language claim.", subjects: ["example-language"] }];
function technology() {
  return {
    slug: "example-language", name: "Example", category: "language", eligibleRoles: ["language"],
    summary: "A test language claim.", difficulty: "beginner", website: "https://example.test/guide", documentation: "https://example.test/guide",
    reviewStatus: "source-reviewed", publicationStatus: "unpublished", checkedOn: "2026-10-15", scope: "Test-only example",
    popularity: { status: "unmeasured", note: "No adoption measurement." },
    facts: [{ text: "A test language claim.", evidenceRefs: ["language-guide"] }],
    editorial: { bestFor: ["Test cases"], notIdealFor: ["Production selection"], strengths: ["Small fixture"], weaknesses: ["Not real content"] },
    ratings: Object.fromEntries(scoreKeys.map((key) => [key, { score: 2, rationale: "Test editorial judgment." }])),
  };
}

describe("reviewed sample boundary (structure and references, not truth verification)", () => {
  it("keeps authored sample provenance and ratings internally resolvable", () => {
    expect(validateSampleTechnologies(sampleTechnologies, sampleEvidence)).toEqual([]);
  });
  it("accepts separately reviewed, unpublished content with unmeasured popularity", () => {
    expect(validateSampleTechnologies([technology()], evidence)).toEqual([]);
  });
  it.each([null, {}, [null], ["bad"]])("rejects malformed sample JSON without throwing", (input) => {
    expect(validateSampleTechnologies(input, evidence).length).toBeGreaterThan(0);
  });
  it("rejects draft/published labels and fabricated popularity statistics", () => {
    expect(validateSampleTechnologies([{ ...technology(), reviewStatus: "draft", publicationStatus: "published", popularity: 5 }], evidence)).toEqual(expect.arrayContaining(["Invalid review/publication status: example-language", "Popularity must remain unmeasured: example-language"]));
  });
  it("requires every editorial metric, integer bounds and a specific rationale", () => {
    const invalid = technology();
    invalid.ratings = { performance: { score: Infinity, rationale: " " } };
    const issues = validateSampleTechnologies([invalid], evidence);
    expect(issues).toContain("Invalid rating performance: example-language");
    expect(issues).toContain("Missing rating seo: example-language");
  });
  it("rejects missing or unrelated evidence and unsafe resource URLs", () => {
    const invalid = { ...technology(), documentation: "javascript:alert(1)", facts: [{ text: "Claim", evidenceRefs: ["missing"] }] };
    expect(validateSampleTechnologies([invalid], evidence)).toEqual(expect.arrayContaining(["Invalid documentation URL: example-language", "Unresolved evidence: missing"]));
    expect(validateSampleTechnologies([technology()], [{ ...evidence[0], subjects: ["different-language"] }])).toContain("Unrelated evidence language-guide: example-language");
  });
  it("rejects duplicate IDs, invalid metadata and unreviewed source metadata", () => {
    expect(validateSampleTechnologies([technology(), technology()], evidence).some((issue) => issue.includes("Duplicate"))).toBe(true);
    expect(validateSampleTechnologies([{ ...technology(), eligibleRoles: ["hosting"] }], evidence).some((issue) => issue.includes("eligible roles"))).toBe(true);
    expect(validateSampleTechnologies([technology()], [{ ...evidence[0], checkedOn: "yesterday", url: "file:///tmp/readme" }]).some((issue) => issue.includes("Invalid evidence"))).toBe(true);
  });
});
