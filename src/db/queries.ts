import { asc, eq } from "drizzle-orm";
import { learningPaths, stackTemplates, technologies } from "@/data/catalog";
import type { Difficulty, LearningPath, StackTemplate, Technology, TechnologyCategory } from "@/types/domain";
import { getDatabase, hasDatabase } from "@/db/client";
import { learningPathsTable, learningSteps, stackItems, stacks, technologiesTable } from "@/db/schema";

export async function listTechnologies(): Promise<Technology[]> {
  if (!hasDatabase()) return technologies;
  const rows = await getDatabase().select().from(technologiesTable).where(eq(technologiesTable.published, true)).orderBy(asc(technologiesTable.name));
  return rows.map(({ categorySlug, published: _published, updatedAt: _updatedAt, ...row }) => ({
    ...row,
    id: row.slug,
    category: categorySlug as TechnologyCategory,
    difficulty: row.difficulty as Difficulty,
    github: row.github ?? undefined,
    license: row.license ?? undefined,
    worksWith: [],
    alternatives: [],
  }));
}

export async function getTechnologyBySlug(slug: string) {
  const catalog = await listTechnologies();
  return catalog.find((technology) => technology.slug === slug) ?? null;
}

export async function listStackTemplates(): Promise<StackTemplate[]> {
  if (!hasDatabase()) return stackTemplates;
  const db = getDatabase();
  const [stackRows, itemRows] = await Promise.all([db.select().from(stacks).orderBy(asc(stacks.name)), db.select().from(stackItems).orderBy(asc(stackItems.position))]);
  return stackRows.map((stack) => ({ ...stack, difficulty: stack.difficulty as Difficulty, technologies: itemRows.filter((item) => item.stackSlug === stack.slug).map((item) => ({ role: item.role, technologySlug: item.technologySlug })) }));
}

export async function getStackBySlug(slug: string) {
  return (await listStackTemplates()).find((stack) => stack.slug === slug) ?? null;
}

export async function listLearningPaths(): Promise<LearningPath[]> {
  if (!hasDatabase()) return learningPaths;
  const db = getDatabase();
  const [pathRows, stepRows] = await Promise.all([db.select().from(learningPathsTable).orderBy(asc(learningPathsTable.title)), db.select().from(learningSteps).orderBy(asc(learningSteps.position))]);
  return pathRows.map((path) => ({ ...path, difficulty: path.difficulty as Difficulty, steps: stepRows.filter((step) => step.pathSlug === path.slug).map((step) => ({ title: step.title, description: step.description, technologySlug: step.technologySlug ?? undefined })) }));
}

export async function getLearningPathBySlug(slug: string) {
  return (await listLearningPaths()).find((path) => path.slug === slug) ?? null;
}
