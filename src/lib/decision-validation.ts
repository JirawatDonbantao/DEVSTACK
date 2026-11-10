import { compatibilityStatuses, difficulties, languagePreferences, projectTypes, scoreKeys, stackRoles } from "@/types/domain";
import type { RecommendationAnswers, StackRole, StackTechnology } from "@/types/domain";
import { validateStackTechnologyCatalog } from "@/data/validation";
import { getStackCoverage, importStackSelections } from "@/lib/stack-roles";
import { serializeBuilderState } from "@/lib/builder-url";
import { isRecord, isSlug, isText } from "@/lib/validation";

export function normalizeRecommendationAnswers(input: unknown): { answers?: RecommendationAnswers; issues: string[] } {
  if (!isRecord(input)) return { issues: ["Answers must be an object"] };
  const issues: string[] = [];
  const experience = input.experience ?? "beginner";
  const priorities = input.priorities ?? [];
  const language = input.language ?? "none";
  if (!projectTypes.some((type) => type === input.projectType)) issues.push("Invalid project type");
  if (!difficulties.some((difficulty) => difficulty === experience)) issues.push("Invalid experience");
  if (!Array.isArray(priorities) || priorities.length > 32 || priorities.some((priority) => !scoreKeys.some((key) => key === priority))) issues.push("Invalid priorities");
  if (!languagePreferences.some((preference) => preference === language)) issues.push("Invalid language preference");
  for (const key of Object.keys(input)) if (!["projectType", "experience", "priorities", "language"].includes(key)) issues.push(`Unknown answer field: ${key}`);
  if (issues.length || !Array.isArray(priorities)) return { issues };
  return {
    answers: {
      projectType: input.projectType as RecommendationAnswers["projectType"],
      experience: experience as RecommendationAnswers["experience"],
      priorities: [...new Set(priorities)] as RecommendationAnswers["priorities"],
      language: language as string,
    },
    issues,
  };
}

/** Checks a proposed engine response. It does not generate or rank candidates. */
export function validateRecommendationOutcome(
  input: unknown,
  catalog: readonly StackTechnology[],
  inputAnswers: RecommendationAnswers,
  requiredRoles: readonly StackRole[] = [],
): string[] {
  const issues = validateStackTechnologyCatalog(catalog);
  const normalized = normalizeRecommendationAnswers(inputAnswers);
  issues.push(...normalized.issues);
  if (issues.length || !normalized.answers) return issues;
  const answers = normalized.answers;
  if (!isRecord(input)) return ["Outcome must be an object"];
  if (input.status === "insufficient-data") {
    if (!Array.isArray(input.results) || input.results.length !== 0) issues.push("Insufficient data must not contain recommended results");
    if (!Array.isArray(input.missingRoles) || input.missingRoles.some((role) => !stackRoles.some((key) => key === role)) || new Set(input.missingRoles).size !== input.missingRoles.length) issues.push("Invalid missing roles");
    if (!isText(input.message)) issues.push("Missing insufficient-data explanation");
    return issues;
  }
  if (input.status !== "ready") return ["Invalid outcome status"];
  if (!Array.isArray(input.results) || !input.results.length || input.results.length > 3) return ["Ready outcome needs one to three results"];
  const ids = new Set<string>();
  const signatures = new Set<string>();

  function records(value: unknown, label: string, maximum: number): Record<string, unknown>[] {
    if (!Array.isArray(value) || value.length > maximum || !value.every(isRecord)) { issues.push(`Invalid ${label}`); return []; }
    return value;
  }
  function strings(value: unknown, label: string): string[] {
    if (!Array.isArray(value) || value.length > 32 || !value.every((item) => isText(item))) { issues.push(`Invalid ${label}`); return []; }
    return value;
  }

  for (const result of input.results) {
    if (!isRecord(result)) { issues.push("Invalid result object"); continue; }
    if (!isSlug(result.id)) issues.push("Invalid result id");
    else if (ids.has(result.id)) issues.push("Duplicate result id");
    else ids.add(result.id);
    if (typeof result.score !== "number" || !Number.isFinite(result.score) || result.score < 0 || result.score > 100) issues.push("Invalid result score");
    const rows = records(result.selections, "result selections", 8);
    if (!rows.length) issues.push("Missing result selections");
    if (rows.some((row) => !stackRoles.some((role) => role === row.role) || !isSlug(row.technologySlug))) issues.push("Invalid canonical result selection");
    const selections = rows.filter((row) => typeof row.role === "string" && typeof row.technologySlug === "string").map((row) => ({ role: row.role as string, technologySlug: row.technologySlug as string }));
    const imported = importStackSelections(selections, catalog);
    issues.push(...imported.issues.map((issue) => issue.message));
    const coverage = getStackCoverage(imported.state, catalog);
    for (const role of requiredRoles) if (![...coverage.selected, ...coverage.implicit].includes(role)) issues.push(`Missing required role: ${role}`);
    const signature = serializeBuilderState(imported.state);
    if (signatures.has(signature)) issues.push("Duplicate recommended selections");
    signatures.add(signature);
    const selectedSlugs = new Set(Object.values(imported.state));

    const factors = records(result.factors, "result factors", 32);
    if (!factors.length) issues.push("Missing result factors");
    const factorIds = new Set<string>();
    for (const factor of factors) {
      if (!isSlug(factor.id) || factorIds.has(factor.id)) issues.push("Invalid or duplicate factor id");
      else factorIds.add(factor.id);
      if (!["projectType", "experience", "language", "priorities"].some((key) => key === factor.answerKey)) issues.push("Invalid factor answer key");
      if (typeof factor.weight !== "number" || !Number.isFinite(factor.weight) || factor.weight < 0 || factor.weight > 100) issues.push("Invalid factor weight");
      if (typeof factor.contribution !== "number" || !Number.isFinite(factor.contribution) || Math.abs(factor.contribution) > 100) issues.push("Invalid factor contribution");
      if (factor.metric !== undefined && !scoreKeys.some((key) => key === factor.metric)) issues.push("Invalid factor metric");
      if (factor.answerKey === "priorities" && !answers.priorities.some((priority) => priority === factor.metric)) issues.push("Priority factor does not match answers");
      if (factor.answerKey === "language" && answers.language === "none" && factor.contribution !== 0) issues.push("Language factor has no preference");
    }
    const reasons = records(result.reasons, "result reasons", 32);
    if (!reasons.length) issues.push("Missing result reasons");
    const explained = new Set<string>();
    for (const reason of reasons) {
      if (!isText(reason.text)) issues.push("Invalid reason text");
      const refs = strings(reason.factorIds, "reason factor references");
      if (!refs.length || new Set(refs).size !== refs.length || refs.some((ref) => !factorIds.has(ref))) issues.push("Invalid reason factor reference");
      for (const ref of refs) explained.add(ref);
    }
    for (const factor of factors) if (factor.contribution !== 0 && isSlug(factor.id) && !explained.has(factor.id)) issues.push(`Unexplained factor: ${factor.id}`);
    if (!strings(result.tradeoffs, "result tradeoffs").length) issues.push("Missing result tradeoffs");

    const pairs = new Set<string>();
    const criticalPairs = new Set<string>();
    for (const assessment of records(result.compatibility, "result compatibility", 28)) {
      if (!selectedSlugs.has(assessment.leftSlug as string) || !selectedSlugs.has(assessment.rightSlug as string) || assessment.leftSlug === assessment.rightSlug) issues.push("Invalid compatibility selection references");
      const key = [String(assessment.leftSlug), String(assessment.rightSlug)].sort().join(":");
      if (pairs.has(key)) issues.push("Duplicate compatibility pair");
      pairs.add(key);
      if (assessment.critical === true) criticalPairs.add(key);
      if (!compatibilityStatuses.some((status) => status === assessment.status) || typeof assessment.critical !== "boolean") issues.push("Invalid compatibility status or critical flag");
      if (!isText(assessment.reason)) issues.push("Missing compatibility reason");
      const refs = strings(assessment.evidenceRefs, "compatibility evidence");
      if (assessment.status !== "unknown" && !refs.length) issues.push("Known compatibility requires evidence");
      if (assessment.status === "incompatible" || (assessment.critical && assessment.status === "unknown")) issues.push("Result has incompatible or unknown critical compatibility");
    }

    const architecture = result.architecture;
    if (!isRecord(architecture)) { issues.push("Missing architecture explanation"); continue; }
    if (architecture.kind !== coverage.architecture) issues.push("Architecture does not match selected coverage");
    if (!["frontend", "backend"].some((role) => role === architecture.languageRole) || !isText(architecture.explanation)) issues.push("Invalid architecture explanation or language role");
    function requireCriticalPair(left: string | undefined, right: string | undefined) {
      if (left && right && !criticalPairs.has([left, right].sort().join(":"))) issues.push(`Missing critical compatibility: ${left} + ${right}`);
    }
    const backendSlug = imported.state.backend ?? (coverage.implicit.includes("backend") ? imported.state.frontend : undefined);
    if (architecture.languageRole === "frontend" && !imported.state.frontend) issues.push("Declared language role is not covered");
    if (architecture.languageRole === "backend" && !backendSlug) issues.push("Declared language role is not covered");
    requireCriticalPair(imported.state.frontend, imported.state.backend);
    if (imported.state.orm) {
      if (!imported.state.database) issues.push("ORM requires a database selection");
      requireCriticalPair(imported.state.orm, imported.state.database);
      requireCriticalPair(backendSlug, imported.state.orm);
    }
    if (imported.state.language) {
      const role = architecture.languageRole;
      const implementationSlug = role === "frontend" ? imported.state.frontend : imported.state.backend ?? (coverage.implicit.includes("backend") ? imported.state.frontend : undefined);
      const implementation = catalog.find((item) => item.slug === implementationSlug);
      requireCriticalPair(imported.state.language, implementationSlug);
      if (!implementation?.languageSlugs?.includes(imported.state.language)) issues.push("Primary language does not match the declared implementation role");
    }
  }
  return [...new Set(issues)];
}
