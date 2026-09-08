export const technologyCategories = [
  "language", "frontend", "fullstack", "backend", "database", "orm", "ui",
  "testing", "tooling", "devops", "hosting", "cloud", "version-control", "api-tool",
] as const;

export type TechnologyCategory = (typeof technologyCategories)[number];
export type Difficulty = "beginner" | "intermediate" | "advanced";
export type ScoreKey = keyof TechnologyScores;

export type TechnologyScores = {
  beginnerFriendly: number;
  performance: number;
  scalability: number;
  seo: number;
  realtime: number;
  developmentSpeed: number;
  ecosystem: number;
  costEfficiency: number;
};

export type Technology = {
  id: string;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  category: TechnologyCategory;
  languages: string[];
  difficulty: Difficulty;
  bestFor: string[];
  notIdealFor: string[];
  strengths: string[];
  weaknesses: string[];
  useCases: string[];
  worksWith: string[];
  alternatives: string[];
  tags: string[];
  website: string;
  documentation: string;
  github?: string;
  license?: string;
  popularity: number;
  scores: TechnologyScores;
};

export type StackTemplate = {
  slug: string;
  name: string;
  description: string;
  difficulty: Difficulty;
  suitableFor: string[];
  technologies: { role: string; technologySlug: string }[];
  pros: string[];
  cons: string[];
  rationale: string;
};

export type LearningPath = {
  slug: string;
  title: string;
  description: string;
  difficulty: Difficulty;
  outcome: string;
  estimatedHours: number;
  steps: { title: string; description: string; technologySlug?: string }[];
};

export type RecommendationAnswers = {
  projectType: "portfolio" | "blog" | "webapp" | "dashboard" | "ecommerce" | "api" | "saas" | "realtime" | "ai";
  experience: Difficulty;
  priorities: readonly ScoreKey[];
  language: string;
};

export type RecommendationResult = {
  id: string;
  score: number;
  technologies: Technology[];
  reasons: string[];
  advantages: string[];
  tradeoffs: string[];
};
