import { validateReviewedContent, validateReviewedTechnologies } from "@/data/content-validation";
import { isRecord, isSlug, isText } from "@/lib/validation";
import { sampleRubricId } from "./technologies";

function sampleTechnologyPolicy(input: unknown): string[] {
  const issues: string[] = [];
  if (!Array.isArray(input) || !input.length || input.length > 12) return ["Sample technologies must contain one to twelve records"];
  for (const item of input) {
    if (!isRecord(item) || !isSlug(item.slug)) continue;
    if (item.reviewStatus !== "source-reviewed" || item.publicationStatus !== "unpublished") issues.push(`Invalid review/publication status: ${item.slug}`);
    if (!isRecord(item.popularity) || item.popularity.status !== "unmeasured" || !isText(item.popularity.note) || Object.keys(item.popularity).some((key) => !["status", "note"].includes(key))) issues.push(`Popularity must remain unmeasured: ${item.slug}`);
  }
  return issues;
}

/** S06 policy is deliberately narrower than the shared reviewed-content contract. */
export function validateSampleTechnologies(input: unknown, sources: unknown): string[] {
  return [...new Set([...validateReviewedTechnologies(input, sources), ...sampleTechnologyPolicy(input)])];
}

export function validateSampleContent(input: unknown): string[] {
  if (!isRecord(input)) return ["Sample bundle must be an object"];
  const issues = validateReviewedContent({
    ...input, rubricId: sampleRubricId,
    comparisonPresets: input.comparisonPresets ?? [], relations: input.relations ?? [],
  });
  issues.push(...sampleTechnologyPolicy(input.technologies));
  if (!Array.isArray(input.stacks) || input.stacks.length !== 3 || !Array.isArray(input.learningPaths) || input.learningPaths.length !== 1) issues.push("S06 snapshot needs three stacks and one path");
  for (const [label, collection] of [["stack", input.stacks], ["path", input.learningPaths]] as const) {
    if (Array.isArray(collection)) for (const item of collection) {
      if (isRecord(item) && item.publicationStatus !== "unpublished") issues.push(`Invalid reviewed ${label}`);
    }
  }
  return [...new Set(issues)];
}
