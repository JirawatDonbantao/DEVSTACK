import type { ReviewedContentBundle } from "@/types/content";
import { sampleRubricId, sampleTechnologies } from "./samples/technologies";
import { sampleEvidence } from "./samples/sources";
import { sampleCompatibility } from "./samples/compatibility";
import { sampleStacks, sampleLearningPaths } from "./samples/stacks-and-path";

/** Detached candidate content only; this does not authorize any database writes. */
export function createReviewedSeedContent(): ReviewedContentBundle {
  return structuredClone({
    rubricId: sampleRubricId,
    sources: sampleEvidence,
    technologies: sampleTechnologies,
    compatibility: sampleCompatibility,
    stacks: sampleStacks,
    learningPaths: sampleLearningPaths,
    comparisonPresets: [],
    relations: [],
  });
}
