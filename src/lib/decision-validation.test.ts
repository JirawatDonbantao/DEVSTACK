import { describe, expect, it } from "vitest";
import { normalizeRecommendationAnswers, validateRecommendationOutcome } from "./decision-validation";
import { validateStackTechnologyCatalog } from "@/data/validation";
import type { RecommendationAnswers, RecommendationResult, StackTechnology } from "@/types/domain";

const catalog: StackTechnology[] = [
  { slug: "python", category: "language", eligibleRoles: ["language"] },
  { slug: "javascript", category: "language", eligibleRoles: ["language"] },
  { slug: "go", category: "language", eligibleRoles: ["language"] },
  { slug: "react", category: "frontend", eligibleRoles: ["frontend"], languageSlugs: ["javascript"] },
  { slug: "fastapi", category: "backend", eligibleRoles: ["backend"], languageSlugs: ["python"] },
];
const answers: RecommendationAnswers = { projectType: "api", experience: "beginner", priorities: ["performance"], language: "python" };
function result(): RecommendationResult {
  return {
    id: "python-api", score: 80,
    selections: [{ role: "language", technologySlug: "python" }, { role: "backend", technologySlug: "fastapi" }],
    factors: [{ id: "performance", answerKey: "priorities", metric: "performance", weight: 1, contribution: 80 }],
    reasons: [{ text: "The fixture prioritizes performance.", factorIds: ["performance"] }],
    tradeoffs: ["Fixture scores are illustrative, not benchmarks."],
    compatibility: [{ leftSlug: "python", rightSlug: "fastapi", status: "compatible", critical: true, reason: "Expected fixture language fit.", evidenceRefs: ["fixture-language-pair"] }],
    architecture: { kind: "api", languageRole: "backend", explanation: "Python is the API implementation language." },
  };
}

describe("decision input boundary", () => {
  it("normalizes skipped optional answers and duplicate priorities without double weighting", () => {
    expect(normalizeRecommendationAnswers({ projectType: "api" })).toEqual({ answers: { projectType: "api", experience: "beginner", priorities: [], language: "none" }, issues: [] });
    expect(normalizeRecommendationAnswers({ ...answers, priorities: ["performance", "performance"] }).answers?.priorities).toEqual(["performance"]);
  });
  it.each([null, {}, { projectType: "unknown" }, { ...answers, experience: "expert" }, { ...answers, priorities: ["fake"] }, { ...answers, language: "<script>" }])("rejects invalid answers before they reach scoring", (input) => {
    expect(normalizeRecommendationAnswers(input).answers).toBeUndefined();
    expect(normalizeRecommendationAnswers(input).issues.length).toBeGreaterThan(0);
  });
});

describe("future outcome contract (does not execute the legacy engine)", () => {
  it("accepts an explicitly explained valid result and honest insufficient-data output", () => {
    expect(validateRecommendationOutcome({ status: "ready", results: [result()] }, catalog, answers, ["backend"])).toEqual([]);
    expect(validateRecommendationOutcome({ status: "insufficient-data", results: [], missingRoles: ["backend"], message: "No supported backend candidates." }, [], answers, ["backend"])).toEqual([]);
  });
  it.each([NaN, Infinity, -1, 101])("rejects non-finite or out-of-range score %s", (score) => {
    expect(validateRecommendationOutcome({ status: "ready", results: [{ ...result(), score }] }, catalog, answers).some((issue) => issue.includes("score"))).toBe(true);
  });
  it("rejects empty, duplicate and incomplete ready results", () => {
    expect(validateRecommendationOutcome({ status: "ready", results: [] }, catalog, answers).length).toBeGreaterThan(0);
    expect(validateRecommendationOutcome({ status: "ready", results: [result(), { ...result(), id: "same-selections" }] }, catalog, answers).some((issue) => issue.includes("Duplicate"))).toBe(true);
    expect(validateRecommendationOutcome({ status: "ready", results: [result()] }, catalog, answers, ["database"]).some((issue) => issue.includes("Missing required role"))).toBe(true);
  });
  it("allows JS frontend with Python backend but rejects unexplained primary Go + FastAPI", () => {
    const mixed = result();
    mixed.selections = [...mixed.selections, { role: "frontend", technologySlug: "react" }];
    mixed.architecture = { kind: "separate-backend", languageRole: "backend", explanation: "JS frontend calls a separate Python API." };
    mixed.compatibility = [...mixed.compatibility, { leftSlug: "react", rightSlug: "fastapi", status: "needs-configuration", critical: true, reason: "Expected fixture API integration contract.", evidenceRefs: ["fixture-http-boundary"] }];
    expect(validateRecommendationOutcome({ status: "ready", results: [mixed] }, catalog, answers)).toEqual([]);
    const mismatched = result();
    mismatched.selections = [{ role: "language", technologySlug: "go" }, { role: "backend", technologySlug: "fastapi" }];
    expect(validateRecommendationOutcome({ status: "ready", results: [mismatched] }, catalog, answers).some((issue) => issue.includes("Primary language"))).toBe(true);
  });
  it("requires explanation-factor references and evidence for known compatibility", () => {
    const invalid = result();
    invalid.reasons = [{ text: "Unsupported reason", factorIds: ["missing"] }];
    invalid.compatibility = [{ ...invalid.compatibility[0], evidenceRefs: [] }];
    const issues = validateRecommendationOutcome({ status: "ready", results: [invalid] }, catalog, answers);
    expect(issues.some((issue) => issue.includes("factor reference"))).toBe(true);
    expect(issues.some((issue) => issue.includes("evidence"))).toBe(true);
  });
  it.each(["incompatible", "unknown"] as const)("does not certify a result with %s critical compatibility", (status) => {
    const invalid = result();
    invalid.compatibility = [{ ...invalid.compatibility[0], status }];
    expect(validateRecommendationOutcome({ status: "ready", results: [invalid] }, catalog, answers).length).toBeGreaterThan(0);
  });
  it("does not allow an omitted critical pair or a false non-critical flag to stand in for evidence", () => {
    const missing = result();
    missing.compatibility = [];
    expect(validateRecommendationOutcome({ status: "ready", results: [missing] }, catalog, answers).some((issue) => issue.includes("Missing critical compatibility"))).toBe(true);
    const mislabeled = result();
    mislabeled.compatibility = [{ ...mislabeled.compatibility[0], critical: false }];
    expect(validateRecommendationOutcome({ status: "ready", results: [mislabeled] }, catalog, answers).some((issue) => issue.includes("Missing critical compatibility"))).toBe(true);
  });
  it("rejects invalid role metadata and unknown language refs without fabricating capabilities", () => {
    expect(validateStackTechnologyCatalog([{ slug: "invalid", category: "fake", eligibleRoles: ["hosting"], covers: ["database"], languageSlugs: ["missing"] }])).toHaveLength(4);
  });
});
