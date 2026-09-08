import { describe, expect, it } from "vitest";
import { buildTechnologyRelations } from "@/db/seed-data";

describe("buildTechnologyRelations", () => {
  it("keeps works-with and alternative relations as distinct, de-duplicated rows", () => {
    const relations = buildTechnologyRelations([
      { slug: "nextjs", worksWith: ["vercel", "vercel"], alternatives: ["nuxt"] },
      { slug: "nuxt", worksWith: [], alternatives: [] },
      { slug: "vercel", worksWith: [], alternatives: [] },
    ]);

    expect(relations).toEqual([
      { sourceSlug: "nextjs", targetSlug: "vercel", kind: "works_with" },
      { sourceSlug: "nextjs", targetSlug: "nuxt", kind: "alternative" },
    ]);
  });
});
