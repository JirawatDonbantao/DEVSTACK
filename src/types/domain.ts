export const technologyCategories = [
  "language", "frontend", "fullstack", "backend", "database", "orm", "ui",
  "testing", "tooling", "devops", "hosting", "cloud", "version-control", "api-tool",
] as const;

export type TechnologyCategory = (typeof technologyCategories)[number];
export const difficulties = ["beginner", "intermediate", "advanced"] as const;
export type Difficulty = (typeof difficulties)[number];
export const scoreKeys = ["beginnerFriendly", "performance", "scalability", "seo", "realtime", "developmentSpeed", "ecosystem", "costEfficiency"] as const;
export type ScoreKey = (typeof scoreKeys)[number];

export const stackRoles = ["language", "frontend", "backend", "database", "orm", "ui", "testing", "deployment"] as const;
export type StackRole = (typeof stackRoles)[number];
export type StackSelection = { role: StackRole; technologySlug: string };
export type StackState = Partial<Record<StackRole, string>>;

// Authored role metadata is separate from draft catalog categories/content.
export type StackTechnology = {
  slug: string;
  category: TechnologyCategory;
  eligibleRoles: readonly StackRole[];
  covers?: readonly StackRole[];
  languageSlugs?: readonly string[];
};

export const compatibilityStatuses = ["compatible", "needs-configuration", "incompatible", "unknown"] as const;
export type CompatibilityStatus = (typeof compatibilityStatuses)[number];
export type CompatibilityAssessment = {
  leftSlug: string;
  rightSlug: string;
  status: CompatibilityStatus;
  critical: boolean;
  reason: string;
  evidenceRefs: readonly string[];
};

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
  projectType: (typeof projectTypes)[number];
  experience: Difficulty;
  priorities: readonly ScoreKey[];
  language: string;
};

// Existing engine output is intentionally not certified as the new contract.
export type LegacyRecommendationResult = {
  id: string;
  score: number;
  technologies: Technology[];
  reasons: string[];
  advantages: string[];
  tradeoffs: string[];
};

export const projectTypes = ["portfolio", "blog", "webapp", "dashboard", "ecommerce", "api", "saas", "realtime", "ai"] as const;
export const languagePreferences = ["none", "javascript", "typescript", "python", "php", "java", "csharp"] as const;

export type RecommendationFactor = {
  id: string;
  answerKey: "projectType" | "experience" | "language" | "priorities";
  metric?: ScoreKey;
  weight: number;
  contribution: number;
};

export type RecommendationResult = {
  id: string;
  score: number;
  selections: readonly StackSelection[];
  factors: readonly RecommendationFactor[];
  reasons: readonly { text: string; factorIds: readonly string[] }[];
  tradeoffs: readonly string[];
  compatibility: readonly CompatibilityAssessment[];
  architecture: {
    kind: "integrated" | "separate-backend" | "api" | "partial";
    languageRole: "frontend" | "backend";
    explanation: string;
  };
};

export type RecommendationOutcome =
  | { status: "ready"; results: readonly RecommendationResult[] }
  | { status: "insufficient-data"; results: readonly []; missingRoles: readonly StackRole[]; message: string };
