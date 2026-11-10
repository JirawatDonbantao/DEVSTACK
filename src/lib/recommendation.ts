import type { RecommendationAnswers, LegacyRecommendationResult, ScoreKey, Technology, TechnologyCategory } from "@/types/domain";

const profiles: Record<RecommendationAnswers["projectType"], { roles: TechnologyCategory[]; metrics: ScoreKey[]; useCases: string[] }> = {
  portfolio: { roles: ["language", "fullstack", "ui", "hosting"], metrics: ["beginnerFriendly", "seo", "developmentSpeed", "costEfficiency"], useCases: ["Portfolio"] },
  blog: { roles: ["fullstack", "ui", "hosting"], metrics: ["seo", "developmentSpeed", "costEfficiency"], useCases: ["Blog"] },
  webapp: { roles: ["language", "frontend", "backend", "database", "hosting"], metrics: ["developmentSpeed", "ecosystem", "scalability"], useCases: ["Web App"] },
  dashboard: { roles: ["frontend", "backend", "database", "ui"], metrics: ["developmentSpeed", "ecosystem", "performance"], useCases: ["Dashboard"] },
  ecommerce: { roles: ["fullstack", "database", "orm", "hosting"], metrics: ["seo", "scalability", "ecosystem"], useCases: ["E-Commerce"] },
  api: { roles: ["language", "backend", "database", "orm"], metrics: ["performance", "scalability", "developmentSpeed"], useCases: ["API"] },
  saas: { roles: ["language", "fullstack", "database", "orm", "ui", "hosting"], metrics: ["scalability", "developmentSpeed", "ecosystem"], useCases: ["SaaS"] },
  realtime: { roles: ["fullstack", "database", "hosting"], metrics: ["realtime", "scalability", "developmentSpeed"], useCases: ["Realtime"] },
  ai: { roles: ["language", "backend", "database", "hosting"], metrics: ["developmentSpeed", "performance", "ecosystem"], useCases: ["AI App"] },
};

function scoreTechnology(technology: Technology, answers: RecommendationAnswers, profile: (typeof profiles)[RecommendationAnswers["projectType"]]) {
  const metrics = [...profile.metrics, ...answers.priorities];
  const mean = metrics.reduce((total, metric) => total + technology.scores[metric], 0) / metrics.length;
  let score = ((mean - 1) / 4) * 100;
  if (technology.useCases.some((useCase) => profile.useCases.includes(useCase))) score += 12;
  if (answers.language !== "none" && technology.languages.some((language) => language.toLowerCase().includes(answers.language))) score += 8;
  if (answers.experience === "beginner" && technology.difficulty === "intermediate") score -= 8;
  if (answers.experience === "beginner" && technology.difficulty === "advanced") score -= 20;
  if (answers.experience === "intermediate" && technology.difficulty === "advanced") score -= 8;
  return Math.round(Math.max(0, Math.min(100, score)));
}

export function recommendStacks(catalog: Technology[], answers: RecommendationAnswers): LegacyRecommendationResult[] {
  const profile = profiles[answers.projectType];
  const rankedByRole = profile.roles.map((role) => catalog
    .filter((technology) => technology.category === role)
    .map((technology) => ({ technology, score: scoreTechnology(technology, answers, profile) }))
    .sort((left, right) => right.score - left.score || left.technology.slug.localeCompare(right.technology.slug))
    .slice(0, 3));

  return [0, 1, 2].map((variant) => {
    const selections = rankedByRole.map((ranked) => ranked[variant % ranked.length]).filter(Boolean);
    const score = Math.round(selections.reduce((total, item) => total + item.score, 0) / selections.length);
    return {
      id: `${answers.projectType}-${variant + 1}`,
      score,
      technologies: selections.map((item) => item.technology),
      reasons: [`Designed for ${profile.useCases.join(" and ")} projects.`, `Prioritizes ${[...new Set([...profile.metrics, ...answers.priorities])].slice(0, 3).join(", ")}.`],
      advantages: selections.slice(0, 3).map((item) => `${item.technology.name} scores strongly for this profile.`),
      tradeoffs: selections.filter((item) => item.technology.difficulty === "advanced").map((item) => `${item.technology.name} has a steeper learning curve.`).concat("Validate operational and team constraints before committing."),
    };
  });
}
