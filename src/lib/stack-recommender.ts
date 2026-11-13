import type { LanguageId, ProjectTypeId } from "@/data/starter-stacks";
import { listStarterStacks, type ResolvedStack } from "@/lib/starter-stacks";

// Three questions → the starter stacks that fit best, with reasons taken from the answers.
// Plain rules, no AI: the same answers always give the same result, and every point is explained.

export const projectTypeOptions: { id: ProjectTypeId; label: string; hint: string; noun: string }[] = [
  { id: "content", label: "Portfolio, blog or docs", hint: "Mostly pages of content", noun: "portfolios, blogs and docs" },
  { id: "webapp", label: "Web app with accounts and data", hint: "Sign-in, forms, a database", noun: "web apps with accounts and data" },
  { id: "api", label: "API or mobile app backend", hint: "No web pages, just endpoints", noun: "APIs and mobile app backends" },
  { id: "realtime", label: "Live updates", hint: "Chat, live dashboard, multiplayer", noun: "apps with live updates" },
  { id: "data-ai", label: "Data or AI features", hint: "Python libraries on the server", noun: "data and AI projects" },
  { id: "enterprise", label: "Company-style backend", hint: "Practise patterns used at work", noun: "company-style backends" },
];

export const levelOptions = [
  { id: "new", label: "I’m new to web development", rank: 0 },
  { id: "some", label: "I’ve built a small project", rank: 1 },
  { id: "confident", label: "I’m comfortable with one stack", rank: 2 },
] as const;
export type LevelId = (typeof levelOptions)[number]["id"];

export const languageOptions: { id: LanguageId | "any"; label: string }[] = [
  { id: "javascript", label: "JavaScript / TypeScript" },
  { id: "python", label: "Python" },
  { id: "java", label: "Java" },
  { id: "any", label: "No preference" },
];

export type RecommendAnswers = { type: ProjectTypeId; level: LevelId; lang: LanguageId | "any" };
export type ParsedAnswers = { answers: Partial<RecommendAnswers>; complete: boolean; notice: string | null };

const stackLevelRank = { beginner: 0, intermediate: 1, advanced: 2 } as const;

function single(value: string | string[] | undefined) {
  return Array.isArray(value) ? (new Set(value).size === 1 ? value[0] : "__conflict__") : value;
}

export function parseRecommendAnswers(params: Record<string, string | string[] | undefined>): ParsedAnswers {
  const answers: Partial<RecommendAnswers> = {};
  let invalid = false;
  const type = single(params.type);
  const level = single(params.level);
  const lang = single(params.lang);
  if (type !== undefined) {
    const option = projectTypeOptions.find((item) => item.id === type);
    if (option) answers.type = option.id; else invalid = true;
  }
  if (level !== undefined) {
    const option = levelOptions.find((item) => item.id === level);
    if (option) answers.level = option.id; else invalid = true;
  }
  if (lang !== undefined) {
    const option = languageOptions.find((item) => item.id === lang);
    if (option) answers.lang = option.id; else invalid = true;
  }
  const complete = Boolean(answers.type && answers.level && answers.lang);
  return { answers, complete, notice: invalid ? "Some answers were not recognised. Please check them again." : null };
}

export type Recommendation = {
  stack: ResolvedStack;
  score: number;
  strength: "Strong match" | "Good match" | "Partial match";
  reasons: string[];
  cautions: string[];
};

export function scoreStack(stack: ResolvedStack, answers: RecommendAnswers): Recommendation {
  const reasons: string[] = [];
  const cautions: string[] = [];
  let score = 0;

  const typeNoun = projectTypeOptions.find((item) => item.id === answers.type)!.noun;
  const typeIndex = stack.fits.projectTypes.indexOf(answers.type);
  if (typeIndex === 0) {
    score += 40;
    reasons.push(`Made for ${typeNoun}.`);
  } else if (typeIndex > 0) {
    score += 25;
    reasons.push(`Also works for ${typeNoun}.`);
  } else {
    cautions.push(`Not designed for ${typeNoun}.`);
  }

  const languageLabel = languageOptions.find((item) => item.id === stack.fits.language)!.label;
  if (answers.lang === "any") {
    score += 10;
  } else if (answers.lang === stack.fits.language) {
    score += 25;
    reasons.push(`You write it in ${languageLabel}, the language you prefer.`);
  } else {
    const preferred = languageOptions.find((item) => item.id === answers.lang)!.label;
    cautions.push(`Uses ${languageLabel} rather than ${preferred}.`);
  }

  const userRank = levelOptions.find((item) => item.id === answers.level)!.rank;
  const gap = stackLevelRank[stack.level] - userRank;
  if (gap <= 0) {
    score += 15;
    reasons.push("Fits your current experience.");
  } else if (gap === 1) {
    score += 5;
    cautions.push("A step up from your current experience, so expect some new concepts.");
  } else {
    score -= 10;
    cautions.push("Much more to learn than your current experience suggests.");
  }

  const strength = score >= 70 ? "Strong match" : score >= 45 ? "Good match" : "Partial match";
  return { stack, score, strength, reasons, cautions };
}

/** Best three stacks; ties keep the order the stacks are listed in. */
export function recommendStacks(answers: RecommendAnswers, limit = 3): Recommendation[] {
  return listStarterStacks()
    .map((stack, index) => ({ result: scoreStack(stack, answers), index }))
    .sort((left, right) => right.result.score - left.result.score || left.index - right.index)
    .slice(0, limit)
    .map(({ result }) => result);
}
