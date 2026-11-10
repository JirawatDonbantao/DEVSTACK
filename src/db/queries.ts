import { learningPaths, stackTemplates, technologies } from "@/data/catalog";
import type { LearningPath, StackTemplate, Technology } from "@/types/domain";
import { hasDatabase } from "@/db/client";

// These fixtures are a legacy preview, not a reader for reviewed/published rows.
function assertLegacyPreview() {
  if (hasDatabase()) {
    throw new Error("Database catalog reads are disabled until the reviewed-content reader is ready in S10.");
  }
}

export async function listTechnologies(): Promise<Technology[]> {
  assertLegacyPreview();
  return technologies;
}

export async function getTechnologyBySlug(slug: string) {
  const catalog = await listTechnologies();
  return catalog.find((technology) => technology.slug === slug) ?? null;
}

export async function listStackTemplates(): Promise<StackTemplate[]> {
  assertLegacyPreview();
  return stackTemplates;
}

export async function getStackBySlug(slug: string) {
  return (await listStackTemplates()).find((stack) => stack.slug === slug) ?? null;
}

export async function listLearningPaths(): Promise<LearningPath[]> {
  assertLegacyPreview();
  return learningPaths;
}

export async function getLearningPathBySlug(slug: string) {
  return (await listLearningPaths()).find((path) => path.slug === slug) ?? null;
}
