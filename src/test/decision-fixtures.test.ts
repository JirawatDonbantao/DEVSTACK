import { describe, expect, it } from "vitest";
import { decisionCases } from "./fixtures/decision-cases";
import { normalizeRecommendationAnswers, validateRecommendationOutcome } from "@/lib/decision-validation";
import { importStackSelections } from "@/lib/stack-roles";
import { restoreBuilderState, serializeBuilderState } from "@/lib/builder-url";

describe("S05 expected fixture/schema proof — no legacy engine execution", () => {
  it.each(decisionCases)("$id: expected response meets the declared contract", (fixture) => {
    const normalized = normalizeRecommendationAnswers(fixture.answers);
    expect(normalized.issues).toEqual([]);
    expect(normalized.answers).toBeDefined();
    if (!normalized.answers) throw new Error("Fixture answers must be valid");
    expect(validateRecommendationOutcome(fixture.expected, fixture.catalog, normalized.answers, fixture.requiredRoles)).toEqual([]);
    for (const expected of fixture.expected.results) {
      const imported = importStackSelections(expected.selections, fixture.catalog);
      expect(imported.issues).toEqual([]);
      const restored = restoreBuilderState(serializeBuilderState(imported.state), fixture.catalog);
      expect(restored).toEqual(imported);
    }
  });

  it("keeps fixture IDs unique and covers the declared future behavioral cases", () => {
    expect(new Set(decisionCases.map((fixture) => fixture.id)).size).toBe(decisionCases.length);
    expect(decisionCases.map((fixture) => fixture.id)).toEqual(expect.arrayContaining(["empty-catalog", "incomplete-catalog", "duplicate-candidates", "incompatible", "language-fit", "ties", "default-api", "duplicate-priorities", "explanation-consistency"]));
  });

  it("validates declared candidate rejection examples rather than running a ranking algorithm", () => {
    for (const fixture of decisionCases.filter((item) => item.rejectedIds)) {
      const { answers } = normalizeRecommendationAnswers(fixture.answers);
      if (!answers) throw new Error("Fixture answers must be valid");
      for (const id of fixture.rejectedIds ?? []) {
        const candidate = fixture.proposedResponses.find((proposal) => proposal.id === id);
        expect(candidate, `Missing fixture proposal ${id}`).toBeDefined();
        expect(validateRecommendationOutcome({ status: "ready", results: [candidate] }, fixture.catalog, answers, fixture.requiredRoles).length).toBeGreaterThan(0);
      }
    }
  });

  it("defines duplicate-priority equivalence and an explicit deterministic tie oracle", () => {
    const duplicate = decisionCases.find((fixture) => fixture.id === "duplicate-priorities")!;
    const single = decisionCases.find((fixture) => fixture.id === duplicate.equivalentAnswersTo)!;
    expect(normalizeRecommendationAnswers(duplicate.answers)).toEqual(normalizeRecommendationAnswers(single.answers));
    expect(duplicate.expected).toEqual(single.expected);
    const tie = decisionCases.find((fixture) => fixture.id === "ties")!;
    expect(tie.expected.results.map((result) => result.id)).toEqual(tie.tieOrder);
    expect(new Set(tie.expected.results.map((result) => result.score)).size).toBe(1);
    const signatures = tie.expected.results.map((result) => serializeBuilderState(importStackSelections(result.selections, tie.catalog).state));
    expect(signatures).toEqual([...signatures].sort());
  });
});
