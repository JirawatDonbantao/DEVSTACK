import { compatibilityStatuses, difficulties, scoreKeys, stackRoles, technologyCategories } from "@/types/domain";
import type { StackTechnology } from "@/types/domain";
import { importStackSelections, resolveStackRole } from "@/lib/stack-roles";
import { isHttpUrl, isRecord, isSlug, isText } from "@/lib/validation";

export function validateStackTechnologyCatalog(input: unknown): string[] {
  if (!Array.isArray(input) || input.length > 1000) return ["Role catalog must be a bounded array"];
  const issues: string[] = [];
  const known = new Map(input.filter(isRecord).map((item) => [item.slug, item]));
  const seen = new Set<string>();
  for (const item of input) {
    if (!isRecord(item) || !isSlug(item.slug)) { issues.push("Invalid role catalog technology"); continue; }
    if (seen.has(item.slug)) issues.push(`Duplicate role catalog slug: ${item.slug}`);
    seen.add(item.slug);
    if (!technologyCategories.some((category) => category === item.category)) issues.push(`Invalid role catalog category: ${item.slug}`);
    if (!Array.isArray(item.eligibleRoles) || item.eligibleRoles.some((role) => !stackRoles.some((key) => key === role)) || new Set(item.eligibleRoles).size !== item.eligibleRoles.length) issues.push(`Invalid eligible roles: ${item.slug}`);
    if (item.covers !== undefined && (!Array.isArray(item.covers) || item.covers.some((role) => role !== "backend") || new Set(item.covers).size !== item.covers.length || !Array.isArray(item.eligibleRoles) || !item.eligibleRoles.includes("frontend"))) issues.push(`Invalid implicit coverage: ${item.slug}`);
    if (item.languageSlugs !== undefined && (!Array.isArray(item.languageSlugs) || new Set(item.languageSlugs).size !== item.languageSlugs.length || item.languageSlugs.some((slug) => !isSlug(slug) || known.get(slug)?.category !== "language"))) issues.push(`Invalid language references: ${item.slug}`);
  }
  return issues;
}

/** Draft structural validation; supply authored role metadata to check eligibility. */
export function validateCatalog(input: unknown, roleCatalog?: readonly StackTechnology[]): string[] {
  if (!isRecord(input)) return ["Catalog must be an object"];
  const issues: string[] = [];
  function records(value: unknown, label: string): Record<string, unknown>[] {
    if (!Array.isArray(value) || value.length > 1000) { issues.push(`Invalid ${label} collection`); return []; }
    const valid: Record<string, unknown>[] = [];
    for (const item of value) {
      if (isRecord(item)) valid.push(item);
      else issues.push(`Invalid ${label} item`);
    }
    return valid;
  }
  function textFields(item: Record<string, unknown>, fields: string[], label: string) {
    for (const field of fields) if (!isText(item[field])) issues.push(`Invalid ${field} for ${label}`);
  }
  function stringList(value: unknown, label: string): string[] {
    if (!Array.isArray(value) || value.length > 100 || !value.every((entry) => isText(entry))) { issues.push(`Invalid ${label} list`); return []; }
    return value;
  }
  function checkSlugs(items: Record<string, unknown>[], label: string) {
    const slugs = new Set<string>();
    for (const item of items) {
      if (!isSlug(item.slug)) { issues.push(`Invalid ${label} slug`); continue; }
      if (slugs.has(item.slug)) issues.push(`Duplicate ${label} slug: ${item.slug}`);
      slugs.add(item.slug);
    }
    return slugs;
  }

  const technologies = records(input.technologies, "technology");
  const stacks = records(input.stackTemplates, "stack");
  const presets = records(input.comparisonPresets, "comparison");
  const paths = records(input.learningPaths, "learning path");
  const slugs = checkSlugs(technologies, "technology");
  checkSlugs(stacks, "stack");
  checkSlugs(presets, "comparison");
  checkSlugs(paths, "learning path");
  const identities = new Set<string>();

  for (const technology of technologies) {
    const label = isSlug(technology.slug) ? technology.slug : "technology";
    textFields(technology, ["id", "name", "shortDescription", "description"], label);
    if (isText(technology.id) && identities.has(technology.id)) issues.push(`Duplicate technology id: ${technology.id}`);
    if (isText(technology.id)) identities.add(technology.id);
    if (!technologyCategories.some((category) => category === technology.category)) issues.push(`Invalid category for ${label}`);
    if (!difficulties.some((difficulty) => difficulty === technology.difficulty)) issues.push(`Invalid difficulty for ${label}`);
    if (typeof technology.popularity !== "number" || !Number.isFinite(technology.popularity) || technology.popularity < 0) issues.push(`Invalid popularity for ${label}`);
    for (const field of ["languages", "bestFor", "notIdealFor", "strengths", "weaknesses", "useCases", "tags"]) stringList(technology[field], `${field} for ${label}`);
    for (const field of ["website", "documentation", "github"]) {
      if (field === "github" && technology[field] === undefined) continue;
      if (!isHttpUrl(technology[field])) issues.push(`Invalid ${field} URL for ${label}`);
    }
    if (technology.license !== undefined && !isText(technology.license)) issues.push(`Invalid license for ${label}`);
    if (!isRecord(technology.scores)) issues.push(`Invalid scores for ${label}`);
    else {
      for (const key of scoreKeys) {
        const score = technology.scores[key];
        if (score === undefined) issues.push(`Missing score ${key} for ${label}`);
        else if (typeof score !== "number" || !Number.isInteger(score) || score < 1 || score > 5) issues.push(`Invalid score ${key} for ${label}`);
      }
      for (const key of Object.keys(technology.scores)) if (!scoreKeys.some((known) => known === key)) issues.push(`Unknown score key for ${label}: ${key}`);
    }
    for (const [field, kind] of [["worksWith", "works-with"], ["alternatives", "alternative"]]) {
      const seen = new Set<string>();
      for (const slug of stringList(technology[field], `${kind} for ${label}`)) {
        if (seen.has(slug)) issues.push(`Duplicate ${kind} reference for ${label}: ${slug}`);
        seen.add(slug);
        if (!slugs.has(slug)) issues.push(`Unknown ${kind} technology: ${label} -> ${slug}`);
        if (slug === label) issues.push(`Self ${kind} reference for ${label}`);
      }
    }
  }
  if (roleCatalog) {
    issues.push(...validateStackTechnologyCatalog(roleCatalog));
    for (const item of roleCatalog) if (!slugs.has(item.slug)) issues.push(`Unknown role catalog technology: ${item.slug}`);
  }
  for (const stack of stacks) {
    const label = isSlug(stack.slug) ? stack.slug : "stack";
    textFields(stack, ["name", "description", "rationale"], label);
    if (!difficulties.some((difficulty) => difficulty === stack.difficulty)) issues.push(`Invalid difficulty for ${label}`);
    for (const field of ["suitableFor", "pros", "cons"]) stringList(stack[field], `${field} for ${label}`);
    const rows = records(stack.technologies, `technology selections for ${label}`);
    if (!rows.length || rows.length > 8) issues.push(`Invalid stack selection count for ${label}`);
    const roles = new Set<string>();
    const references = new Set<string>();
    for (const row of rows) {
      const role = typeof row.role === "string" ? resolveStackRole(row.role) : undefined;
      if (!role) issues.push(`Unknown stack role for ${label}`);
      else if (roles.has(role)) issues.push(`Duplicate stack role for ${label}: ${role}`);
      else roles.add(role);
      if (!isSlug(row.technologySlug) || !slugs.has(row.technologySlug)) issues.push(`Unknown stack technology: ${String(row.technologySlug)}`);
      if (isSlug(row.technologySlug) && references.has(row.technologySlug)) issues.push(`Duplicate stack reference for ${label}: ${row.technologySlug}`);
      if (isSlug(row.technologySlug)) references.add(row.technologySlug);
    }
    if (roleCatalog && rows.every((row) => typeof row.role === "string" && typeof row.technologySlug === "string")) {
      const selections = rows.map((row) => ({ role: row.role as string, technologySlug: row.technologySlug as string }));
      issues.push(...importStackSelections(selections, roleCatalog).issues.map((issue) => issue.message));
    }
  }
  for (const preset of presets) {
    const label = isSlug(preset.slug) ? preset.slug : "comparison";
    if (preset.name !== undefined && !isText(preset.name)) issues.push(`Invalid name for ${label}`);
    const items = stringList(preset.items, `comparison for ${label}`);
    if (items.length < 2 || items.length > 3) issues.push(`Invalid comparison size for ${label}`);
    const seen = new Set<string>();
    for (const slug of items) {
      if (seen.has(slug)) issues.push(`Duplicate comparison reference for ${label}: ${slug}`);
      seen.add(slug);
      if (!slugs.has(slug)) issues.push(`Unknown comparison technology: ${slug}`);
    }
  }
  for (const path of paths) {
    const label = isSlug(path.slug) ? path.slug : "learning path";
    textFields(path, ["title", "description", "outcome"], label);
    if (!difficulties.some((difficulty) => difficulty === path.difficulty)) issues.push(`Invalid difficulty for ${label}`);
    if (typeof path.estimatedHours !== "number" || !Number.isFinite(path.estimatedHours) || path.estimatedHours <= 0) issues.push(`Invalid duration for ${label}`);
    const steps = records(path.steps, `steps for ${label}`);
    if (!steps.length || steps.length > 100) issues.push(`Invalid learning step count for ${label}`);
    const titles = new Set<string>();
    for (const step of steps) {
      textFields(step, ["title", "description"], label);
      if (isText(step.title) && titles.has(step.title)) issues.push(`Duplicate learning step title for ${label}: ${step.title}`);
      if (isText(step.title)) titles.add(step.title);
      if (step.technologySlug !== undefined && (!isSlug(step.technologySlug) || !slugs.has(step.technologySlug))) issues.push(`Unknown learning technology: ${String(step.technologySlug)}`);
    }
  }
  if (input.compatibilityRules !== undefined) {
    const pairs = new Set<string>();
    for (const rule of records(input.compatibilityRules, "compatibility rule")) {
      if (!isSlug(rule.left) || !isSlug(rule.right) || !slugs.has(rule.left) || !slugs.has(rule.right) || rule.left === rule.right) issues.push("Invalid compatibility technology references");
      if (!compatibilityStatuses.some((status) => status === rule.status)) issues.push("Invalid compatibility status");
      if (!isText(rule.note)) issues.push("Invalid compatibility reason");
      const key = [String(rule.left), String(rule.right)].sort().join(":");
      if (pairs.has(key)) issues.push("Duplicate compatibility pair");
      pairs.add(key);
    }
  }
  return [...new Set(issues)];
}
