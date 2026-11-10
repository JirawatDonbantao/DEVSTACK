import { categoryLabels, technologies as catalog } from "@/data/catalog";
import { sampleEvidence } from "@/data/samples/sources";
import { sampleTechnologies } from "@/data/samples/technologies";
import { technologyDetails } from "@/data/technology-details";
import { rolesForCategory } from "@/lib/explore-roles";
import type { ContentSource } from "@/types/content";
import type { Difficulty, ScoreKey, Technology } from "@/types/domain";

// The one place pages read technology data from. It merges three sources:
//   1. data/catalog.ts           — 72 tools: name, category, level, languages, common uses
//   2. data/technology-details.ts — official links + one editorial good-fit / trade-off line each
//   3. data/samples/*            — 12 tools checked against official docs, with sources and rated scores
// Generated placeholder text in the catalog (description, strengths…) is deliberately never exposed.

export const difficultyLabels: Record<Difficulty, string> = { beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced" };
const difficultyOrder: Record<Difficulty, number> = { beginner: 0, intermediate: 1, advanced: 2 };

export const ratingLabels: Record<ScoreKey, string> = {
  beginnerFriendly: "Beginner friendly", performance: "Performance", scalability: "Scalability", seo: "SEO",
  realtime: "Realtime", developmentSpeed: "Development speed", ecosystem: "Ecosystem", costEfficiency: "Cost efficiency",
};

export type ReviewedDetails = {
  checkedOn: string;
  scope: string;
  facts: { text: string; sourceNumbers: number[] }[];
  bestFor: readonly string[];
  notIdealFor: readonly string[];
  strengths: readonly string[];
  weaknesses: readonly string[];
  ratings: { key: ScoreKey; label: string; score: number; rationale: string }[];
  sources: ContentSource[];
};

export type PublicTechnology = {
  slug: string;
  name: string;
  category: Technology["category"];
  categoryLabel: string;
  roles: { id: string; label: string }[];
  summary: string;
  difficulty: Difficulty;
  difficultyLabel: string;
  languages: string[];
  useCases: string[];
  website: string;
  documentation: string;
  goodFit: string;
  tradeoff: string;
  /** Present only for tools whose facts were checked against official documentation. */
  reviewed: ReviewedDetails | null;
};

function sentence(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function buildReviewed(slug: string): ReviewedDetails | null {
  const sample = sampleTechnologies.find((item) => item.slug === slug);
  if (!sample) return null;
  // Number sources in the order facts first cite them, so "Source 1" means the same thing on the whole page.
  const sourceIds: string[] = [];
  for (const fact of sample.facts) for (const id of fact.evidenceRefs) if (!sourceIds.includes(id)) sourceIds.push(id);
  const sources = sourceIds.map((id) => {
    const source = sampleEvidence.find((item) => item.id === id);
    if (!source) throw new Error(`Unknown source ${id} for ${slug}`);
    return source;
  });
  return {
    checkedOn: sample.checkedOn,
    scope: sample.scope,
    facts: sample.facts.map((fact) => ({ text: fact.text, sourceNumbers: fact.evidenceRefs.map((id) => sourceIds.indexOf(id) + 1) })),
    ...sample.editorial,
    ratings: (Object.keys(ratingLabels) as ScoreKey[]).map((key) => ({ key, label: ratingLabels[key], ...sample.ratings[key] })),
    sources,
  };
}

function toPublic(technology: Technology): PublicTechnology {
  const detail = technologyDetails[technology.slug];
  const reviewed = buildReviewed(technology.slug);
  const sample = sampleTechnologies.find((item) => item.slug === technology.slug);
  return {
    slug: technology.slug,
    name: technology.name,
    category: technology.category,
    categoryLabel: categoryLabels[technology.category],
    roles: rolesForCategory(technology.category).map(({ id, label }) => ({ id, label })),
    summary: sample?.summary ?? sentence(technology.shortDescription),
    difficulty: technology.difficulty,
    difficultyLabel: difficultyLabels[technology.difficulty],
    languages: technology.languages.map((language) => (language === "Multiple" ? "Many languages" : language)),
    useCases: technology.useCases,
    website: detail.website,
    documentation: detail.documentation,
    goodFit: detail.goodFit,
    tradeoff: detail.tradeoff,
    reviewed,
  };
}

const allTechnologies: readonly PublicTechnology[] = catalog.map(toPublic).sort(compareByName);
// The catalog lists the most widely used tools of each category first; alternatives keep that order.
const catalogRank = new Map(catalog.map((technology, index) => [technology.slug, index]));
const byCatalogRank = (left: PublicTechnology, right: PublicTechnology) => (catalogRank.get(left.slug) ?? 0) - (catalogRank.get(right.slug) ?? 0);

export function compareByName(left: { name: string; slug: string }, right: { name: string; slug: string }) {
  return left.name.localeCompare(right.name, "en", { sensitivity: "base", numeric: true }) || left.slug.localeCompare(right.slug);
}

export function compareByDifficulty(left: PublicTechnology, right: PublicTechnology) {
  return difficultyOrder[left.difficulty] - difficultyOrder[right.difficulty] || compareByName(left, right);
}

export function listTechnologies(): readonly PublicTechnology[] {
  return allTechnologies;
}

export function getTechnology(slug: string): PublicTechnology | undefined {
  return allTechnologies.find((technology) => technology.slug === slug);
}

/** Other tools that do the same job: same category first, then tools sharing a role. */
export function getAlternatives(slug: string, limit = 4): PublicTechnology[] {
  const technology = getTechnology(slug);
  if (!technology) return [];
  const roleIds = new Set(technology.roles.map((role) => role.id));
  const sameCategory = allTechnologies.filter((other) => other.slug !== slug && other.category === technology.category).sort(byCatalogRank);
  const sameRole = allTechnologies.filter((other) => other.slug !== slug && other.category !== technology.category && other.roles.some((role) => roleIds.has(role.id))).sort(byCatalogRank);
  return [...sameCategory, ...sameRole].slice(0, limit);
}
