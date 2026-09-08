import { comparisonPresets, compatibilityRules, learningPaths, stackTemplates, technologies, categoryLabels } from "@/data/catalog";
import { validateCatalog } from "@/data/validation";
import { getDatabase } from "@/db/client";
import { buildTechnologyRelations } from "@/db/seed-data";
import { categories, comparisonItems, comparisons, compatibilityRulesTable, learningPathsTable, learningSteps, stackItems, stacks, technologiesTable, technologyRelations } from "@/db/schema";

const issues = validateCatalog({ technologies, stackTemplates, comparisonPresets, learningPaths });
if (issues.length) throw new Error(`Seed validation failed:\n${issues.join("\n")}`);
const db = getDatabase();

for (const [sortOrder, [slug, name]] of Object.entries(categoryLabels).entries()) {
  await db.insert(categories).values({ slug, name, sortOrder }).onConflictDoUpdate({ target: categories.slug, set: { name, sortOrder } });
}
for (const technology of technologies) {
  const { id: _id, category, worksWith: _worksWith, alternatives: _alternatives, ...values } = technology;
  await db.insert(technologiesTable).values({ ...values, categorySlug: category }).onConflictDoUpdate({ target: technologiesTable.slug, set: { ...values, categorySlug: category, updatedAt: new Date() } });
}
await db.delete(technologyRelations);
const relations = buildTechnologyRelations(technologies);
if (relations.length) await db.insert(technologyRelations).values(relations);
await db.delete(stackItems); await db.delete(stacks);
for (const stack of stackTemplates) {
  const { technologies: items, ...values } = stack;
  await db.insert(stacks).values(values);
  if (items.length) await db.insert(stackItems).values(items.map((item, position) => ({ stackSlug: stack.slug, technologySlug: item.technologySlug, role: item.role, position })));
}
await db.delete(comparisonItems); await db.delete(comparisons);
for (const comparison of comparisonPresets) {
  await db.insert(comparisons).values({ slug: comparison.slug, name: comparison.name });
  await db.insert(comparisonItems).values(comparison.items.map((technologySlug, position) => ({ comparisonSlug: comparison.slug, technologySlug, position })));
}
await db.delete(compatibilityRulesTable);
await db.insert(compatibilityRulesTable).values(compatibilityRules.map((rule) => ({ leftSlug: rule.left, rightSlug: rule.right, status: rule.status, note: rule.note })));
await db.delete(learningSteps); await db.delete(learningPathsTable);
for (const path of learningPaths) {
  const { steps, ...values } = path;
  await db.insert(learningPathsTable).values(values);
  await db.insert(learningSteps).values(steps.map((step, position) => ({ pathSlug: path.slug, ...step, position })));
}
console.log(`Seeded ${technologies.length} technologies, ${stackTemplates.length} stacks, and ${learningPaths.length} learning paths.`);
