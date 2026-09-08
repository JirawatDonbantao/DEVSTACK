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
