import type { CompatibilityAssessment, Difficulty, RecommendationResult, ScoreKey, StackRole, StackSelection, StackTechnology } from "./domain";

// Canonical reviewed-content contract, extracted from S06 authoring shapes.
// domain.Technology/StackTemplate/LearningPath remain the explicit legacy API.
export type PublicationStatus = "unpublished" | "published";
export type ContentReview = { reviewStatus: "source-reviewed"; publicationStatus: PublicationStatus; checkedOn: string };
export type ContentSource = {
  id: string; title: string; url: string; publisher: string;
  checkedOn: string; scope: string; supports: string; subjects: readonly string[];
};
export type Popularity =
  | { status: "unmeasured"; note: string }
  // Version 1 measurements are nonnegative safe integer counts, not normalized scores.
  | { status: "measured"; value: number; basis: string; measuredOn: string; evidenceRefs: readonly string[] };
export type ContentRatings = Record<ScoreKey, { score: number; rationale: string }>;
export type ReviewedTechnology = StackTechnology & ContentReview & {
  name: string; summary: string; difficulty: Difficulty;
  website: string; documentation: string; scope: string;
  popularity: Popularity;
  facts: readonly { text: string; evidenceRefs: readonly string[] }[];
  editorial: { bestFor: readonly string[]; notIdealFor: readonly string[]; strengths: readonly string[]; weaknesses: readonly string[] };
  ratings: ContentRatings;
};
export type ContentCompatibility = CompatibilityAssessment & {
  id: string; checkedOn: string; basis: "documented" | "inferred" | "unresolved";
  scope: string; conditions: readonly string[];
};
export type ReviewedStack = ContentReview & {
  slug: string; name: string; description: string; rationale: string;
  selections: readonly StackSelection[]; requiredRoles: readonly StackRole[];
  architecture: RecommendationResult["architecture"];
  compatibilityRefs: readonly string[]; tradeoffs: readonly string[]; relatedPathSlugs: readonly string[];
};
export type ReviewedLearningPath = ContentReview & {
  slug: string; title: string; description: string; difficulty: Difficulty;
  prerequisites: readonly string[]; outcomes: readonly string[];
  estimatedHours: { minimum: number; maximum: number; basis: "editorial-estimate" };
  relatedTechnologySlugs: readonly string[]; relatedStackSlugs: readonly string[];
  steps: readonly { key: string; title: string; objective: string; exercise: string; technologySlugs: readonly string[]; evidenceRefs: readonly string[] }[];
};
export type ReviewedComparisonPreset = ContentReview & {
  slug: string; name: string; scope: string; rationale: string; items: readonly string[];
};
export const technologyRelationKinds = ["works_with", "alternative"] as const;
export type ContentTechnologyRelation = { sourceSlug: string; targetSlug: string; kind: (typeof technologyRelationKinds)[number] };
export type ReviewedContentBundle = {
  rubricId: string;
  sources: readonly ContentSource[];
  technologies: readonly ReviewedTechnology[];
  compatibility: readonly ContentCompatibility[];
  stacks: readonly ReviewedStack[];
  learningPaths: readonly ReviewedLearningPath[];
  comparisonPresets: readonly ReviewedComparisonPreset[];
  relations: readonly ContentTechnologyRelation[];
};
