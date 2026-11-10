import { compatibilityStatuses, difficulties, scoreKeys, stackRoles } from "@/types/domain";
import type { StackTechnology } from "@/types/domain";
import { technologyRelationKinds } from "@/types/content";
import { validateStackTechnologyCatalog } from "@/data/validation";
import { isHttpUrl, isRecord, isSlug, isText } from "@/lib/validation";
import { getStackCoverage, importStackSelections } from "@/lib/stack-roles";

const reviewFields = ["reviewStatus", "publicationStatus", "checkedOn"];
function checkFields(item: Record<string, unknown>, allowed: readonly string[], issues: string[]) {
  for (const field of Object.keys(item)) if (!allowed.includes(field)) issues.push(`Unknown content field: ${field}`);
}

function isDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().startsWith(value);
}

function textList(value: unknown): value is string[] {
  return Array.isArray(value) && value.length > 0 && value.length <= 32 && value.every((item) => isText(item));
}

function evidenceContext(input: unknown, issues: string[]) {
  const sources = new Map<string, Record<string, unknown>>();
  if (!Array.isArray(input) || input.length > 1000) issues.push("Invalid evidence collection");
  else for (const source of input) {
    if (!isRecord(source) || !isSlug(source.id)) { issues.push("Invalid evidence record"); continue; }
    checkFields(source, ["id", "title", "url", "publisher", "checkedOn", "scope", "supports", "subjects"], issues);
    if (sources.has(source.id)) issues.push(`Duplicate evidence id: ${source.id}`);
    sources.set(source.id, source);
    if (![source.title, source.publisher, source.scope, source.supports].every((field) => isText(field)) || !isHttpUrl(source.url) || !isDate(source.checkedOn) || !textList(source.subjects) || source.subjects.some((slug) => !isSlug(slug))) issues.push(`Invalid evidence metadata: ${source.id}`);
  }
  return function checkRefs(value: unknown, subject: string, otherSubject?: string) {
    if (!textList(value) || new Set(value).size !== value.length) { issues.push(`Invalid evidence references: ${subject}`); return; }
    const subjects = otherSubject ? [subject, otherSubject] : [subject];
    const covered = new Set<string>();
    for (const ref of value) {
      const source = sources.get(ref);
      if (!source) issues.push(`Unresolved evidence: ${ref}`);
      else if (!Array.isArray(source.subjects) || !subjects.some((slug) => (source.subjects as unknown[]).includes(slug))) issues.push(`Unrelated evidence ${ref}: ${subject}`);
      else for (const slug of subjects) if (source.subjects.includes(slug)) covered.add(slug);
    }
    for (const slug of subjects) if (!covered.has(slug)) issues.push(`Evidence does not cover subject: ${slug}`);
  };
}

/** Shared reviewed-content boundary. Passing does not verify the truth of prose. */
export function validateReviewedTechnologies(input: unknown, sources: unknown): string[] {
  const issues: string[] = [];
  const checkRefs = evidenceContext(sources, issues);
  if (!Array.isArray(input) || !input.length || input.length > 1000) return [...issues, "Reviewed technologies must contain one to one thousand records"];
  for (const item of input) if (isRecord(item)) {
    for (const [field, maximum] of [["eligibleRoles", 8], ["covers", 1], ["languageSlugs", 32]] as const) {
      if (Array.isArray(item[field]) && item[field].length > maximum) return [...issues, `Oversized role metadata: ${field}`];
    }
  }
  issues.push(...validateStackTechnologyCatalog(input));
  for (const item of input) {
    if (!isRecord(item) || !isSlug(item.slug)) { issues.push("Invalid sample technology"); continue; }
    const slug = item.slug;
    checkFields(item, [...reviewFields, "slug", "category", "eligibleRoles", "covers", "languageSlugs", "name", "summary", "difficulty", "website", "documentation", "scope", "popularity", "facts", "editorial", "ratings"], issues);
    for (const field of ["name", "summary", "scope"]) if (!isText(item[field])) issues.push(`Invalid ${field}: ${slug}`);
    if (item.reviewStatus !== "source-reviewed" || !["unpublished", "published"].some((status) => status === item.publicationStatus)) issues.push(`Invalid review/publication status: ${slug}`);
    if (!isDate(item.checkedOn)) issues.push(`Invalid review date: ${slug}`);
    if (!difficulties.some((value) => value === item.difficulty)) issues.push(`Invalid difficulty: ${slug}`);
    const popularity = item.popularity;
    if (!isRecord(popularity)) issues.push(`Invalid popularity: ${slug}`);
    else if (popularity.status === "unmeasured") {
      if (!isText(popularity.note) || Object.keys(popularity).some((key) => !["status", "note"].includes(key))) issues.push(`Invalid unmeasured popularity: ${slug}`);
    } else if (popularity.status === "measured") {
      if (typeof popularity.value !== "number" || !Number.isSafeInteger(popularity.value) || popularity.value < 0 || !isText(popularity.basis) || !isDate(popularity.measuredOn) || Object.keys(popularity).some((key) => !["status", "value", "basis", "measuredOn", "evidenceRefs"].includes(key))) issues.push(`Invalid measured popularity: ${slug}`);
      checkRefs(popularity.evidenceRefs, slug);
    } else issues.push(`Invalid popularity status: ${slug}`);
    for (const field of ["website", "documentation"]) if (!isHttpUrl(item[field])) issues.push(`Invalid ${field} URL: ${slug}`);
    if (!Array.isArray(item.facts) || !item.facts.length || item.facts.length > 16) issues.push(`Missing bounded factual claims: ${slug}`);
    else for (const fact of item.facts) {
      if (!isRecord(fact) || !isText(fact.text)) { issues.push(`Invalid factual claim: ${slug}`); continue; }
      checkFields(fact, ["text", "evidenceRefs"], issues);
      checkRefs(fact.evidenceRefs, slug);
    }
    if (!isRecord(item.editorial)) issues.push(`Missing editorial guidance: ${slug}`);
    else {
      checkFields(item.editorial, ["bestFor", "notIdealFor", "strengths", "weaknesses"], issues);
      for (const field of ["bestFor", "notIdealFor", "strengths", "weaknesses"]) if (!textList(item.editorial[field])) issues.push(`Invalid editorial ${field}: ${slug}`);
    }
    const ratings = isRecord(item.ratings) ? item.ratings : {};
    for (const key of scoreKeys) {
      const rating = ratings[key];
      if (rating === undefined) issues.push(`Missing rating ${key}: ${slug}`);
      else if (!isRecord(rating) || typeof rating.score !== "number" || !Number.isInteger(rating.score) || rating.score < 1 || rating.score > 5 || !isText(rating.rationale)) issues.push(`Invalid rating ${key}: ${slug}`);
      else checkFields(rating, ["score", "rationale"], issues);
    }
    for (const key of Object.keys(ratings)) if (!scoreKeys.some((known) => known === key)) issues.push(`Unknown rating metric ${key}: ${slug}`);
  }
  return [...new Set(issues)];
}

/** Canonical content checks plus cross-record publication gates, before any write. */
export function validateReviewedContent(input: unknown): string[] {
  if (!isRecord(input)) return ["Sample bundle must be an object"];
  const issues = validateReviewedTechnologies(input.technologies, input.sources);
  if (issues.length) return issues;
  checkFields(input, ["rubricId", "sources", "technologies", "compatibility", "stacks", "learningPaths", "comparisonPresets", "relations"], issues);
  const catalog = input.technologies as StackTechnology[];
  const slugs = new Set(catalog.map((item) => item.slug));
  const checkRefs = evidenceContext(input.sources, issues);
  if (!isSlug(input.rubricId)) issues.push("Missing or invalid rubric id");
  function records(value: unknown, label: string, maximum: number): Record<string, unknown>[] {
    if (!Array.isArray(value) || value.length > maximum || !value.every(isRecord)) { issues.push(`Invalid ${label} collection`); return []; }
    return value;
  }
  function checkReview(item: Record<string, unknown>, label: string) {
    if (!isSlug(item.slug) || item.reviewStatus !== "source-reviewed" || !["unpublished", "published"].some((status) => status === item.publicationStatus) || !isDate(item.checkedOn)) issues.push(`Invalid reviewed ${label}`);
  }
  function checkReferences(value: unknown, known: Set<unknown>, label: string, allowEmpty = false): string[] {
    if (allowEmpty && Array.isArray(value) && !value.length) return [];
    if (!textList(value) || new Set(value).size !== value.length) { issues.push(`Invalid ${label} references`); return []; }
    for (const slug of value) if (!known.has(slug)) issues.push(`Unknown ${label}: ${slug}`);
    return value;
  }
  const compatibility = records(input.compatibility, "compatibility", 1000);
  const stacks = records(input.stacks, "stack", 1000);
  const paths = records(input.learningPaths, "path", 1000);
  const comparisons = records(input.comparisonPresets, "comparison", 1000);
  const relations = records(input.relations, "relation", 1000);
  const pathSlugs = new Set(paths.map((path) => path.slug));
  const stackSlugs = new Set(stacks.map((stack) => stack.slug));
  if (stackSlugs.size !== stacks.length || pathSlugs.size !== paths.length) issues.push("Duplicate stack/path slug");
  const pairs = new Map<string, Record<string, unknown>>();
  const pairKeys = new Set<string>();
  for (const pair of compatibility) {
    checkFields(pair, ["id", "leftSlug", "rightSlug", "status", "critical", "reason", "evidenceRefs", "checkedOn", "basis", "scope", "conditions"], issues);
    if (!isSlug(pair.id) || pairs.has(pair.id)) issues.push("Duplicate or invalid compatibility id");
    else pairs.set(pair.id, pair);
    if (!isSlug(pair.leftSlug) || !isSlug(pair.rightSlug) || !slugs.has(pair.leftSlug) || !slugs.has(pair.rightSlug) || pair.leftSlug === pair.rightSlug) issues.push("Invalid compatibility endpoints");
    else checkRefs(pair.evidenceRefs, pair.leftSlug, pair.rightSlug);
    if (isSlug(pair.leftSlug) && isSlug(pair.rightSlug)) {
      const key = [pair.leftSlug, pair.rightSlug].sort().join(":");
      if (pairKeys.has(key)) issues.push("Duplicate compatibility pair");
      pairKeys.add(key);
    }
    if (!compatibilityStatuses.some((status) => status === pair.status) || typeof pair.critical !== "boolean") issues.push("Invalid compatibility status/critical flag");
    if (!["documented", "inferred", "unresolved"].some((basis) => basis === pair.basis) || ((pair.status === "unknown") !== (pair.basis === "unresolved"))) issues.push("Invalid compatibility evidence basis");
    if (!isText(pair.scope) || !isText(pair.reason) || !textList(pair.conditions) || !isDate(pair.checkedOn)) issues.push("Invalid compatibility context");
  }
  for (const stack of stacks) {
    checkFields(stack, [...reviewFields, "slug", "name", "description", "rationale", "selections", "requiredRoles", "architecture", "compatibilityRefs", "tradeoffs", "relatedPathSlugs"], issues);
    checkReview(stack, "stack");
    for (const field of ["name", "description", "rationale"]) if (!isText(stack[field])) issues.push(`Invalid stack ${field}`);
    if (!textList(stack.tradeoffs)) issues.push("Missing stack tradeoffs");
    checkReferences(stack.relatedPathSlugs, pathSlugs, "path", true);
    const rows = records(stack.selections, "selection", 8);
    for (const row of rows) checkFields(row, ["role", "technologySlug"], issues);
    if (!rows.length || rows.some((row) => !stackRoles.some((role) => role === row.role) || !isSlug(row.technologySlug))) issues.push("Invalid canonical stack selections");
    const imported = importStackSelections(rows.filter((row) => typeof row.role === "string" && typeof row.technologySlug === "string").map((row) => ({ role: row.role as string, technologySlug: row.technologySlug as string })), catalog);
    issues.push(...imported.issues.map((issue) => issue.message));
    const coverage = getStackCoverage(imported.state, catalog);
    const required = checkReferences(stack.requiredRoles, new Set(stackRoles), "required role");
    for (const role of required) if (![...coverage.selected, ...coverage.implicit].some((covered) => covered === role)) issues.push(`Missing required role: ${role}`);
    const architecture = stack.architecture;
    if (!isRecord(architecture)) { issues.push("Architecture is missing"); continue; }
    checkFields(architecture, ["kind", "languageRole", "explanation"], issues);
    if (architecture.kind !== coverage.architecture || !["frontend", "backend"].some((role) => role === architecture.languageRole) || !isText(architecture.explanation)) issues.push("Architecture does not match stack coverage");
    const backend = imported.state.backend ?? (coverage.implicit.includes("backend") ? imported.state.frontend : undefined);
    const implementation = architecture.languageRole === "frontend" ? imported.state.frontend : backend;
    if (!implementation || !imported.state.language || !catalog.find((technology) => technology.slug === implementation)?.languageSlugs?.includes(imported.state.language)) issues.push("Architecture primary language does not fit implementation");
    const assessments = checkReferences(stack.compatibilityRefs, new Set(pairs.keys()), "compatibility").map((id) => pairs.get(id)).filter((pair) => pair !== undefined);
    const selected = new Set(Object.values(imported.state));
    for (const pair of assessments) {
      if (typeof pair.leftSlug !== "string" || typeof pair.rightSlug !== "string" || !selected.has(pair.leftSlug) || !selected.has(pair.rightSlug)) issues.push("Stack compatibility references unselected technology");
      if (pair.status === "incompatible" || (pair.critical && pair.status === "unknown")) issues.push("Unresolved critical pair in sample stack");
    }
    const critical = [[imported.state.language, implementation], [imported.state.frontend, imported.state.backend], [backend, imported.state.orm], [imported.state.orm, imported.state.database], [imported.state.frontend, imported.state.deployment]];
    if (imported.state.orm && (!backend || !imported.state.database)) issues.push("ORM requires backend coverage and database");
    for (const [left, right] of critical) if (left && right && !assessments.some((pair) => pair.critical === true && [pair.leftSlug, pair.rightSlug].includes(left) && [pair.leftSlug, pair.rightSlug].includes(right))) issues.push(`Missing critical pair: ${left} + ${right}`);
  }
  const stepKeys = new Set<string>();
  for (const path of paths) {
    checkFields(path, [...reviewFields, "slug", "title", "description", "difficulty", "prerequisites", "outcomes", "estimatedHours", "relatedTechnologySlugs", "relatedStackSlugs", "steps"], issues);
    checkReview(path, "path");
    for (const field of ["title", "description"]) if (!isText(path[field])) issues.push(`Invalid path ${field}`);
    if (!difficulties.some((difficulty) => difficulty === path.difficulty)) issues.push("Invalid path difficulty");
    if (!textList(path.prerequisites) || !textList(path.outcomes)) issues.push("Missing path prerequisites/outcomes");
    const duration = path.estimatedHours;
    if (isRecord(duration)) checkFields(duration, ["minimum", "maximum", "basis"], issues);
    if (!isRecord(duration) || duration.basis !== "editorial-estimate" || typeof duration.minimum !== "number" || !Number.isFinite(duration.minimum) || duration.minimum <= 0 || typeof duration.maximum !== "number" || !Number.isFinite(duration.maximum) || duration.maximum < duration.minimum) issues.push("Invalid editorial duration");
    const related = checkReferences(path.relatedTechnologySlugs, slugs, "technology");
    const relatedStacks = checkReferences(path.relatedStackSlugs, stackSlugs, "stack");
    for (const slug of relatedStacks) {
      const stack = stacks.find((candidate) => candidate.slug === slug);
      if (stack && (!Array.isArray(stack.relatedPathSlugs) || !stack.relatedPathSlugs.includes(path.slug))) issues.push("Path/stack relation is not reciprocal");
    }
    for (const stack of stacks) if (Array.isArray(stack.relatedPathSlugs) && stack.relatedPathSlugs.includes(path.slug) && (typeof stack.slug !== "string" || !relatedStacks.includes(stack.slug))) issues.push("Stack/path relation is not reciprocal");
    const steps = records(path.steps, "learning step", 10);
    if (steps.length < 6) issues.push("Learning path needs six to ten steps");
    for (const step of steps) {
      checkFields(step, ["key", "title", "objective", "exercise", "technologySlugs", "evidenceRefs"], issues);
      if (!isSlug(step.key) || typeof path.slug !== "string" || !step.key.startsWith(`${path.slug}-`)) issues.push("Invalid stable step key");
      else if (stepKeys.has(step.key)) issues.push(`Duplicate step key: ${step.key}`);
      else stepKeys.add(step.key);
      for (const field of ["title", "objective", "exercise"]) if (!isText(step[field])) issues.push(`Invalid learning step ${field}`);
      const technologies = checkReferences(step.technologySlugs, slugs, "technology");
      if (!technologies.length || technologies.length > 2 || technologies.some((slug) => !related.includes(slug))) issues.push("Step technologies must belong to the path (one or two per step)");
      checkRefs(step.evidenceRefs, technologies[0] ?? "missing-technology", technologies[1]);
    }
  }
  const technologyRows = (input.technologies as Record<string, unknown>[]);
  const publishedTechnologies = new Set(technologyRows.filter((item) => item.publicationStatus === "published").map((item) => item.slug));
  const publishedStacks = new Set(stacks.filter((item) => item.publicationStatus === "published").map((item) => item.slug));
  const publishedPaths = new Set(paths.filter((item) => item.publicationStatus === "published").map((item) => item.slug));
  function checkPublished(values: unknown, published: Set<unknown>, label: string) {
    if (Array.isArray(values)) for (const value of values) if (!published.has(value)) issues.push(`Published ${label} references unpublished content`);
  }
  for (const technology of technologyRows) if (technology.publicationStatus === "published") checkPublished(technology.languageSlugs, publishedTechnologies, "technology");
  for (const stack of stacks) if (stack.publicationStatus === "published") {
    if (Array.isArray(stack.selections)) for (const row of stack.selections) if (isRecord(row) && !publishedTechnologies.has(row.technologySlug)) issues.push("Published stack references unpublished technology");
    checkPublished(stack.relatedPathSlugs, publishedPaths, "stack");
  }
  for (const path of paths) if (path.publicationStatus === "published") {
    checkPublished(path.relatedTechnologySlugs, publishedTechnologies, "path");
    checkPublished(path.relatedStackSlugs, publishedStacks, "path");
  }
  const comparisonSlugs = new Set<string>();
  for (const comparison of comparisons) {
    checkFields(comparison, [...reviewFields, "slug", "name", "scope", "rationale", "items"], issues);
    checkReview(comparison, "comparison");
    for (const field of ["name", "scope", "rationale"]) if (!isText(comparison[field])) issues.push(`Invalid comparison ${field}`);
    if (isSlug(comparison.slug)) {
      if (comparisonSlugs.has(comparison.slug)) issues.push("Duplicate comparison slug");
      comparisonSlugs.add(comparison.slug);
    }
    const items = checkReferences(comparison.items, slugs, "comparison");
    if (items.length < 2 || items.length > 3) issues.push("Invalid comparison size");
    if (comparison.publicationStatus === "published") checkPublished(items, publishedTechnologies, "comparison");
  }
  const relationKeys = new Set<string>();
  for (const relation of relations) {
    checkFields(relation, ["sourceSlug", "targetSlug", "kind"], issues);
    if (!isSlug(relation.sourceSlug) || !isSlug(relation.targetSlug) || !slugs.has(relation.sourceSlug) || !slugs.has(relation.targetSlug) || relation.sourceSlug === relation.targetSlug || !technologyRelationKinds.some((kind) => kind === relation.kind)) { issues.push("Invalid technology relation"); continue; }
    const key = JSON.stringify([relation.sourceSlug, relation.targetSlug, relation.kind]);
    if (relationKeys.has(key)) issues.push("Duplicate technology relation");
    relationKeys.add(key);
    if (publishedTechnologies.has(relation.sourceSlug) && !publishedTechnologies.has(relation.targetSlug)) issues.push("Published technology relation references unpublished content");
  }
  return [...new Set(issues)];
}
