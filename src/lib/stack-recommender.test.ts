import { describe, expect, it } from "vitest";
import { languageOptions, levelOptions, parseRecommendAnswers, projectTypeOptions, recommendStacks, type RecommendAnswers } from "@/lib/stack-recommender";

const top = (answers: RecommendAnswers) => recommendStacks(answers).map((r) => r.stack.slug);

describe("parseRecommendAnswers", () => {
  it("accepts a full set of known answers", () => {
    expect(parseRecommendAnswers({ type: "api", level: "new", lang: "python" })).toEqual({ answers: { type: "api", level: "new", lang: "python" }, complete: true, notice: null });
  });

  it("is incomplete without all three answers and flags unknown values", () => {
    expect(parseRecommendAnswers({ type: "api" }).complete).toBe(false);
    const bad = parseRecommendAnswers({ type: "game", level: "new", lang: ["python", "java"] });
    expect(bad.complete).toBe(false);
    expect(bad.answers).toEqual({ level: "new" });
    expect(bad.notice).toMatch(/not recognised/);
  });
});

describe("recommendStacks", () => {
  it("puts the obvious stack first for clear answers", () => {
    expect(top({ type: "content", level: "new", lang: "javascript" })[0]).toBe("portfolio-site");
    expect(top({ type: "webapp", level: "some", lang: "javascript" })[0]).toBe("nextjs-fullstack");
    expect(top({ type: "data-ai", level: "some", lang: "python" })[0]).toBe("react-python-api");
    expect(top({ type: "api", level: "new", lang: "javascript" })[0]).toBe("node-rest-api");
    expect(top({ type: "realtime", level: "some", lang: "any" })[0]).toBe("realtime-prototype");
    expect(top({ type: "enterprise", level: "confident", lang: "java" })[0]).toBe("java-spring-api");
  });

  it("explains a language mismatch and a big experience gap instead of hiding them", () => {
    const java = recommendStacks({ type: "enterprise", level: "new", lang: "python" }).find((r) => r.stack.slug === "java-spring-api")!;
    const first = java;
    expect(first.cautions.join(" ")).toMatch(/Java rather than Python/);
    expect(first.cautions.join(" ")).toMatch(/Much more to learn/);
    expect(first.strength).not.toBe("Strong match");
  });

  it("returns three distinct stacks with reasons for every answer combination", () => {
    for (const type of projectTypeOptions) for (const level of levelOptions) for (const lang of languageOptions) {
      const results = recommendStacks({ type: type.id, level: level.id, lang: lang.id });
      expect(results).toHaveLength(3);
      expect(new Set(results.map((r) => r.stack.slug)).size).toBe(3);
      expect(results[0].reasons.length + results[0].cautions.length).toBeGreaterThan(0);
      expect(results[0].score).toBeGreaterThanOrEqual(results[1].score);
    }
  });

  it("gives the same result every time", () => {
    const answers: RecommendAnswers = { type: "webapp", level: "new", lang: "any" };
    expect(top(answers)).toEqual(top(answers));
  });
});
