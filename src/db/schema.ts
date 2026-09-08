import { boolean, index, integer, jsonb, pgTable, primaryKey, serial, text, timestamp } from "drizzle-orm/pg-core";
import type { TechnologyScores } from "@/types/domain";

export const categories = pgTable("categories", {
  slug: text("slug").primaryKey(),
  name: text("name").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const technologiesTable = pgTable("technologies", {
  slug: text("slug").primaryKey(),
  name: text("name").notNull(),
  shortDescription: text("short_description").notNull(),
  description: text("description").notNull(),
  categorySlug: text("category_slug").notNull().references(() => categories.slug),
  languages: jsonb("languages").$type<string[]>().notNull().default([]),
  difficulty: text("difficulty").notNull(),
  bestFor: jsonb("best_for").$type<string[]>().notNull().default([]),
  notIdealFor: jsonb("not_ideal_for").$type<string[]>().notNull().default([]),
  strengths: jsonb("strengths").$type<string[]>().notNull().default([]),
  weaknesses: jsonb("weaknesses").$type<string[]>().notNull().default([]),
  useCases: jsonb("use_cases").$type<string[]>().notNull().default([]),
  tags: jsonb("tags").$type<string[]>().notNull().default([]),
  website: text("website").notNull(),
  documentation: text("documentation").notNull(),
  github: text("github"),
  license: text("license"),
  popularity: integer("popularity").notNull().default(3),
  scores: jsonb("scores").$type<TechnologyScores>().notNull(),
  published: boolean("published").notNull().default(true),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [index("technologies_category_idx").on(table.categorySlug), index("technologies_published_idx").on(table.published)]);

export const technologyRelations = pgTable("technology_relations", {
  sourceSlug: text("source_slug").notNull().references(() => technologiesTable.slug, { onDelete: "cascade" }),
  targetSlug: text("target_slug").notNull().references(() => technologiesTable.slug, { onDelete: "cascade" }),
  kind: text("kind").notNull(),
}, (table) => [primaryKey({ columns: [table.sourceSlug, table.targetSlug, table.kind] })]);

export const stacks = pgTable("stack_templates", {
  slug: text("slug").primaryKey(), name: text("name").notNull(), description: text("description").notNull(),
  difficulty: text("difficulty").notNull(), suitableFor: jsonb("suitable_for").$type<string[]>().notNull(),
  pros: jsonb("pros").$type<string[]>().notNull(), cons: jsonb("cons").$type<string[]>().notNull(), rationale: text("rationale").notNull(),
});

export const stackItems = pgTable("stack_template_items", {
  stackSlug: text("stack_slug").notNull().references(() => stacks.slug, { onDelete: "cascade" }),
  technologySlug: text("technology_slug").notNull().references(() => technologiesTable.slug),
  role: text("role").notNull(), position: integer("position").notNull(),
}, (table) => [primaryKey({ columns: [table.stackSlug, table.role] })]);

export const compatibilityRulesTable = pgTable("compatibility_rules", {
  leftSlug: text("left_slug").notNull().references(() => technologiesTable.slug, { onDelete: "cascade" }),
  rightSlug: text("right_slug").notNull().references(() => technologiesTable.slug, { onDelete: "cascade" }),
  status: text("status").notNull(), note: text("note").notNull(),
}, (table) => [primaryKey({ columns: [table.leftSlug, table.rightSlug] })]);

export const comparisons = pgTable("comparison_presets", { slug: text("slug").primaryKey(), name: text("name").notNull() });
export const comparisonItems = pgTable("comparison_preset_items", {
  comparisonSlug: text("comparison_slug").notNull().references(() => comparisons.slug, { onDelete: "cascade" }),
  technologySlug: text("technology_slug").notNull().references(() => technologiesTable.slug), position: integer("position").notNull(),
}, (table) => [primaryKey({ columns: [table.comparisonSlug, table.technologySlug] })]);

export const learningPathsTable = pgTable("learning_paths", {
  slug: text("slug").primaryKey(), title: text("title").notNull(), description: text("description").notNull(),
  difficulty: text("difficulty").notNull(), outcome: text("outcome").notNull(), estimatedHours: integer("estimated_hours").notNull(),
});
export const learningSteps = pgTable("learning_path_steps", {
  id: serial("id").primaryKey(), pathSlug: text("path_slug").notNull().references(() => learningPathsTable.slug, { onDelete: "cascade" }),
  title: text("title").notNull(), description: text("description").notNull(), technologySlug: text("technology_slug").references(() => technologiesTable.slug), position: integer("position").notNull(),
}, (table) => [index("learning_steps_path_idx").on(table.pathSlug)]);
