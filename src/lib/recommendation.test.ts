import { describe, expect, it } from "vitest";
import { technologies } from "@/data/catalog";
import { recommendStacks } from "@/lib/recommendation";

describe("recommendStacks", () => {
  it("returns three deterministic, explainable results", () => {
    const answers = {
      projectType: "portfolio",
      experience: "beginner",
      priorities: ["seo", "developmentSpeed"],
      language: "typescript",
    } as const;
    const first = recommendStacks(technologies, answers);
    const second = recommendStacks(technologies, answers);

    expect(first).toEqual(second);
    expect(first).toHaveLength(3);
    expect(first.every((result) => result.score >= 0 && result.score <= 100)).toBe(true);
    expect(first.every((result) => result.reasons.length > 0)).toBe(true);
  });

  it("uses project-specific roles", () => {
    const [result] = recommendStacks(technologies, {
      projectType: "api",
      experience: "intermediate",
      priorities: ["performance", "scalability"],
      language: "python",
    });
    expect(result.technologies.some((technology) => technology.category === "backend")).toBe(true);
    expect(result.technologies.some((technology) => technology.category === "database")).toBe(true);
  });
});
