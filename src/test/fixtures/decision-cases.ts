import type { RecommendationOutcome, RecommendationResult, StackRole, StackState, StackTechnology } from "@/types/domain";

// Synthetic architecture/response examples from the approved plan.
// Scores and evidence IDs are fixture values, never published editorial claims.
export const decisionRoleCatalog: StackTechnology[] = [
  { slug: "typescript", category: "language", eligibleRoles: ["language"] },
  { slug: "javascript", category: "language", eligibleRoles: ["language"] },
  { slug: "python", category: "language", eligibleRoles: ["language"] },
  { slug: "go", category: "language", eligibleRoles: ["language"] },
  { slug: "nextjs", category: "fullstack", eligibleRoles: ["frontend"], covers: ["backend"], languageSlugs: ["javascript", "typescript"] },
  { slug: "react", category: "frontend", eligibleRoles: ["frontend"], languageSlugs: ["javascript", "typescript"] },
  { slug: "fastapi", category: "backend", eligibleRoles: ["backend"], languageSlugs: ["python"] },
  { slug: "gin", category: "backend", eligibleRoles: ["backend"], languageSlugs: ["go"] },
  { slug: "postgresql", category: "database", eligibleRoles: ["database"] },
  { slug: "sqlite", category: "database", eligibleRoles: ["database"] },
  { slug: "drizzle", category: "orm", eligibleRoles: ["orm"] },
  { slug: "sqlalchemy", category: "orm", eligibleRoles: ["orm"] },
  { slug: "vercel", category: "hosting", eligibleRoles: ["deployment"] },
];

const apiState: StackState = { language: "python", backend: "fastapi", database: "postgresql", orm: "sqlalchemy" };
const mixedState: StackState = { ...apiState, frontend: "react" };
const nextState: StackState = { language: "typescript", frontend: "nextjs", database: "postgresql", orm: "drizzle", deployment: "vercel" };

function responseExample(
  id: string, state: StackState, kind: RecommendationResult["architecture"]["kind"], metric?: "performance", score = 80,
): RecommendationResult {
  const backend = state.backend ?? state.frontend;
  const pairs = [[state.language, backend], [state.frontend, state.backend], [backend, state.orm], [state.orm, state.database]].filter((pair): pair is [string, string] => pair.every((slug) => typeof slug === "string"));
  return {
    id, score,
    selections: Object.entries(state).map(([role, technologySlug]) => ({ role: role as StackRole, technologySlug })),
    factors: [{ id: "fixture-factor", answerKey: metric ? "priorities" : "projectType", ...(metric ? { metric } : {}), weight: 1, contribution: score }],
    reasons: [{ text: "This authored fixture follows its declared profile/priority and architecture.", factorIds: ["fixture-factor"] }],
    tradeoffs: ["This is fixture data; numeric scoring policy and editorial evidence remain pending."],
    compatibility: pairs.map(([leftSlug, rightSlug]) => ({ leftSlug, rightSlug, status: "needs-configuration", critical: true, reason: "Assumed fixture integration boundary, not verified product content.", evidenceRefs: [`fixture-${leftSlug}-${rightSlug}`] })),
    architecture: { kind, languageRole: "backend", explanation: kind === "separate-backend" ? "JS frontend calls a separately implemented Python backend." : "The selected language implements the declared backend coverage." },
  };
}

const api = responseExample("python-api", apiState, "api");
const mixed = responseExample("python-web", mixedState, "separate-backend", "performance");
const next = responseExample("next-fullstack", nextState, "integrated");
const priority = responseExample("python-priority", apiState, "api", "performance");
const sqlite = responseExample("sqlite-api", { ...apiState, database: "sqlite" }, "api");
const goAlternative = responseExample("go-api", { language: "go", backend: "gin" }, "api", "performance", 70);
const invalidLanguage = responseExample("go-fastapi", { language: "go", backend: "fastapi" }, "api");
const incompatible: RecommendationResult = { ...api, id: "incompatible-api", compatibility: api.compatibility.map((assessment, index) => index === 0 ? { ...assessment, status: "incompatible" } : assessment) };
const unknown: RecommendationResult = { ...api, id: "unknown-api", compatibility: api.compatibility.map((assessment, index) => index === 0 ? { ...assessment, status: "unknown", evidenceRefs: [] } : assessment) };
const unsupportedReason: RecommendationResult = { ...priority, id: "unsupported-reason", reasons: [{ text: "An explanation without a driving factor.", factorIds: ["missing-factor"] }] };

export type DecisionCase = {
  id: string;
  purpose: string;
  catalog: readonly StackTechnology[];
  answers: unknown;
  requiredRoles: readonly StackRole[];
  proposedResponses: readonly RecommendationResult[];
  expected: RecommendationOutcome;
  rejectedIds?: readonly string[];
  equivalentAnswersTo?: string;
  tieOrder?: readonly string[];
};

function unavailable(message: string, missingRoles: StackRole[] = []): RecommendationOutcome {
  return { status: "insufficient-data", results: [], missingRoles, message };
}

export const decisionCases: DecisionCase[] = [
  {
    id: "next-fullstack", purpose: "Framework selected once covers frontend and backend; URL preserves all explicit selections.",
    catalog: decisionRoleCatalog, answers: { projectType: "saas", language: "typescript" }, requiredRoles: ["frontend", "backend", "database", "orm", "deployment"],
    proposedResponses: [next], expected: { status: "ready", results: [next] },
  },
  {
    id: "mixed-language", purpose: "JS frontend + Python backend is allowed when architecture and primary language role are explained.",
    catalog: decisionRoleCatalog, answers: { projectType: "webapp", language: "python", priorities: ["performance"] }, requiredRoles: ["frontend", "backend"],
    proposedResponses: [mixed], expected: { status: "ready", results: [mixed] },
  },
  {
    id: "default-api", purpose: "Skipped optional answers normalize to beginner, no priorities and no language preference.",
    catalog: decisionRoleCatalog, answers: { projectType: "api" }, requiredRoles: ["language", "backend", "database", "orm"],
    proposedResponses: [api], expected: { status: "ready", results: [api] },
  },
  {
    id: "empty-catalog", purpose: "No candidates means honest insufficient data, never three empty/NaN stacks.",
    catalog: [], answers: { projectType: "api" }, requiredRoles: ["backend", "database"], proposedResponses: [],
    expected: unavailable("No catalog candidates.", ["backend", "database"]),
  },
  {
    id: "incomplete-catalog", purpose: "Missing required database does not produce a partial recommendation labeled ready.",
    catalog: decisionRoleCatalog.filter((technology) => technology.category !== "database"), answers: { projectType: "api" }, requiredRoles: ["backend", "database", "orm"],
    proposedResponses: [api], rejectedIds: [api.id], expected: unavailable("No supported database candidates.", ["database"]),
  },
  {
    id: "duplicate-candidates", purpose: "Two candidate IDs with identical bindings produce one unique result; up to three is a limit, not a quota.",
    catalog: decisionRoleCatalog, answers: { projectType: "api" }, requiredRoles: ["backend"],
    proposedResponses: [api, { ...api, id: "duplicate-api" }], expected: { status: "ready", results: [api] },
  },
  {
    id: "incompatible", purpose: "A known incompatible critical pair cannot be recommended.",
    catalog: decisionRoleCatalog, answers: { projectType: "api" }, requiredRoles: ["backend"],
    proposedResponses: [incompatible], rejectedIds: [incompatible.id], expected: unavailable("All fixture candidates are incompatible."),
  },
  {
    id: "unknown-critical", purpose: "Unknown critical relationships are insufficient evidence, not compatible by default.",
    catalog: decisionRoleCatalog, answers: { projectType: "api" }, requiredRoles: ["backend"],
    proposedResponses: [unknown], rejectedIds: [unknown.id], expected: unavailable("Critical compatibility has not been established."),
  },
  {
    id: "language-fit", purpose: "Prefer the explained Python match, permit a coherent Go alternative, reject primary Go paired directly with FastAPI.",
    catalog: decisionRoleCatalog, answers: { projectType: "api", language: "python", priorities: ["performance"] }, requiredRoles: ["backend"],
    proposedResponses: [priority, goAlternative, invalidLanguage], rejectedIds: [invalidLanguage.id],
    expected: { status: "ready", results: [priority, goAlternative] },
  },
  {
    id: "ties", purpose: "Equal-scoring results use canonical role/slug query order as the stable tie-break, not iteration order.",
    catalog: decisionRoleCatalog, answers: { projectType: "api" }, requiredRoles: ["backend", "database"],
    proposedResponses: [sqlite, api], expected: { status: "ready", results: [api, sqlite] }, tieOrder: [api.id, sqlite.id],
  },
  {
    id: "single-priority", purpose: "One explicit priority has one factor driving the illustrated explanation.",
    catalog: decisionRoleCatalog, answers: { projectType: "api", priorities: ["performance"] }, requiredRoles: ["backend"],
    proposedResponses: [priority], expected: { status: "ready", results: [priority] },
  },
  {
    id: "duplicate-priorities", purpose: "Duplicate priorities are equivalent input, not extra weight or a new explanation.",
    catalog: decisionRoleCatalog, answers: { projectType: "api", priorities: ["performance", "performance"] }, requiredRoles: ["backend"],
    proposedResponses: [priority], expected: { status: "ready", results: [priority] }, equivalentAnswersTo: "single-priority",
  },
  {
    id: "explanation-consistency", purpose: "Reason text without a valid driving factor cannot be certified as an explanation.",
    catalog: decisionRoleCatalog, answers: { projectType: "api", priorities: ["performance"] }, requiredRoles: ["backend"],
    proposedResponses: [priority, unsupportedReason], rejectedIds: [unsupportedReason.id], expected: { status: "ready", results: [priority] },
  },
];
