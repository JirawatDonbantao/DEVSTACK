import { getTechnology, type PublicTechnology } from "@/lib/technologies";

export const MAX_COMPARE = 3;

export type CompareSelection = {
  technologies: PublicTechnology[];
  notices: string[];
  /** Set when the chosen tools share no role, e.g. React vs PostgreSQL. */
  differentJobs: string | null;
};

/** Reads ?items=react,vue (or repeated ?items=) and explains anything it had to drop. */
export function parseCompareItems(raw: string | string[] | undefined): CompareSelection {
  const values = (Array.isArray(raw) ? raw : raw ? [raw] : [])
    .flatMap((value) => value.split(","))
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);

  const notices: string[] = [];
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  const unknown: string[] = [];
  const technologies: PublicTechnology[] = [];

  for (const slug of values) {
    if (seen.has(slug)) {
      duplicates.add(slug);
      continue;
    }
    seen.add(slug);
    const technology = getTechnology(slug);
    if (technology) technologies.push(technology);
    else unknown.push(slug.slice(0, 40));
  }

  if (duplicates.size > 0) notices.push("A tool was listed more than once, so it is shown once.");
  if (unknown.length > 0) notices.push(`We couldn’t find ${unknown.length === 1 ? "this tool" : "these tools"}: ${unknown.slice(0, 3).join(", ")}.`);
  if (technologies.length > MAX_COMPARE) {
    notices.push(`You can compare up to ${MAX_COMPARE} tools. Showing the first ${MAX_COMPARE}.`);
    technologies.length = MAX_COMPARE;
  }

  let differentJobs: string | null = null;
  if (technologies.length >= 2) {
    const shared = technologies[0].roles.filter((role) => technologies.every((technology) => technology.roles.some((other) => other.id === role.id)));
    if (shared.length === 0) {
      const jobs = technologies.map((technology) => `${technology.name} (${technology.roles.map((role) => role.label).join(", ")})`);
      differentJobs = `These tools do different jobs: ${jobs.join(" vs ")}. Use this to see how they fit together, not to pick one over the other.`;
    }
  }

  return { technologies, notices, differentJobs };
}

export function compareHref(slugs: readonly string[]) {
  return slugs.length > 0 ? `/compare?items=${slugs.join(",")}` : "/compare";
}
