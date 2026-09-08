import { describe, expect, it } from "vitest";
import { technologies } from "@/data/catalog";
import { filterTechnologies } from "@/lib/catalog";

describe("filterTechnologies", () => {
  it("searches names, descriptions, tags, and use cases case-insensitively", () => {
    const results = filterTechnologies(technologies, { query: "REALTIME" });
    expect(results.some((technology) => technology.slug === "supabase")).toBe(true);
  });

  it("combines category and difficulty filters", () => {
    const results = filterTechnologies(technologies, {
      category: "database",
      difficulty: "beginner",
    });
    expect(results.length).toBeGreaterThan(0);
    expect(results.every((technology) => technology.category === "database")).toBe(true);
    expect(results.every((technology) => technology.difficulty === "beginner")).toBe(true);
  });

  it("sorts alphabetically without mutating the catalog", () => {
    const originalFirst = technologies[0].slug;
    const results = filterTechnologies(technologies, { sort: "alphabetical" });
    expect(results[0].name.localeCompare(results[1].name)).toBeLessThanOrEqual(0);
    expect(technologies[0].slug).toBe(originalFirst);
  });
});
