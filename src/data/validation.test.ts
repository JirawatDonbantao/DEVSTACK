import { describe, expect, it } from "vitest";
import { comparisonPresets, learningPaths, stackTemplates, technologies } from "@/data/catalog";
import { validateCatalog } from "@/data/validation";

describe("validateCatalog", () => {
  it("accepts the complete DEVSTACK seed catalog", () => {
    expect(validateCatalog({ technologies, stackTemplates, comparisonPresets, learningPaths })).toEqual([]);
  });

  it("reports duplicate technology slugs", () => {
    const issues = validateCatalog({ technologies: [technologies[0], technologies[0]], stackTemplates: [], comparisonPresets: [], learningPaths: [] });
    expect(issues).toContain(`Duplicate technology slug: ${technologies[0].slug}`);
  });

  it("rejects a technology relation that references an unknown catalog item", () => {
    const technology = {
      ...technologies[0],
      worksWith: ["missing-technology"],
      alternatives: ["missing-alternative"],
    };
    const issues = validateCatalog({ technologies: [technology], stackTemplates: [], comparisonPresets: [], learningPaths: [] });

    expect(issues).toContain(`Unknown works-with technology: ${technology.slug} -> missing-technology`);
    expect(issues).toContain(`Unknown alternative technology: ${technology.slug} -> missing-alternative`);
  });
});

function minimalCatalog(technology: unknown = technologies[0]) {
  return { technologies: [technology], stackTemplates: [], comparisonPresets: [], learningPaths: [] };
}

describe("catalog trust boundary", () => {
  it("rejects the invalid-domain fixture from review instead of returning no issues", () => {
    const issues = validateCatalog(minimalCatalog({ ...technologies[0], category: "made-up", difficulty: "expert", website: "javascript:alert(1)", documentation: "file:///tmp/readme" }));
    expect(issues).toEqual(expect.arrayContaining([
      "Invalid category for javascript", "Invalid difficulty for javascript", "Invalid website URL for javascript", "Invalid documentation URL for javascript",
    ]));
  });

  it.each([null, [], {}, { technologies: "wrong" }])("reports malformed JSON shape without throwing", (input) => {
    expect(() => validateCatalog(input)).not.toThrow();
    expect(validateCatalog(input).length).toBeGreaterThan(0);
  });

  it.each(["javascript:alert(1)", "file:///tmp/catalog", "data:text/html,hello", "https://user:secret@example.test"]) ("rejects unsafe resource URL %s", (website) => {
    expect(validateCatalog(minimalCatalog({ ...technologies[0], website }))).toContain("Invalid website URL for javascript");
  });

  it("requires every score key, integer range and required descriptive fields", () => {
    expect(validateCatalog(minimalCatalog({ ...technologies[0], name: " ", scores: { performance: Infinity, unexpected: 5 } }))).toEqual(expect.arrayContaining([
      "Invalid name for javascript", "Missing score beginnerFriendly for javascript", "Invalid score performance for javascript", "Unknown score key for javascript: unexpected",
    ]));
  });
  it.each([0, 6, 1.5, NaN, Infinity])("rejects score %s outside the integer 1–5 contract", (performance) => {
    expect(validateCatalog(minimalCatalog({ ...technologies[0], scores: { ...technologies[0].scores, performance } }))).toContain("Invalid score performance for javascript");
  });

  it("rejects duplicate and unknown references across catalog collections", () => {
    const input = {
      ...minimalCatalog({ ...technologies[0], worksWith: ["javascript", "javascript"] }),
      comparisonPresets: [{ slug: "duplicate-compare", name: "Example", items: ["javascript", "javascript"] }],
      learningPaths: [{ ...learningPaths[0], steps: [{ title: "Example", description: "Example", technologySlug: "missing" }] }],
    };
    const issues = validateCatalog(input);
    expect(issues).toContain("Duplicate works-with reference for javascript: javascript");
    expect(issues).toContain("Duplicate comparison reference for duplicate-compare: javascript");
    expect(issues).toContain("Unknown learning technology: missing");
  });

  it("checks normalized duplicate roles and eligibility when authored role metadata is supplied", () => {
    const stack = { ...stackTemplates[0], technologies: [{ role: "backend", technologySlug: "javascript" }] };
    const input = { ...minimalCatalog(), stackTemplates: [stack] };
    expect(validateCatalog(input, [{ slug: "javascript", category: "language", eligibleRoles: ["language"] }])).toContain("javascript is not eligible for backend.");
    stack.technologies = [{ role: "language", technologySlug: "javascript" }, { role: "Language", technologySlug: "javascript" }];
    expect(validateCatalog(input).some((issue) => issue.includes("Duplicate stack role"))).toBe(true);
  });
});
