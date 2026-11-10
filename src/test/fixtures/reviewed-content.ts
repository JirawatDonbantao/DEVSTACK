import type { ReviewedContentBundle } from "@/types/content";
import { sampleTechnologies, sampleRubricId } from "@/data/samples/technologies";
import { sampleEvidence } from "@/data/samples/sources";
import { sampleCompatibility } from "@/data/samples/compatibility";
import { sampleStacks, sampleLearningPaths } from "@/data/samples/stacks-and-path";

export function reviewedContentFixture(): ReviewedContentBundle {
  return structuredClone({ rubricId: sampleRubricId, technologies: sampleTechnologies, sources: sampleEvidence, compatibility: sampleCompatibility, stacks: sampleStacks, learningPaths: sampleLearningPaths, comparisonPresets: [], relations: [] });
}
