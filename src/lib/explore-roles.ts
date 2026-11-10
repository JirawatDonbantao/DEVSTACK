import type { Technology, TechnologyCategory } from "@/types/domain";

// "Role" = the part of an app a tool handles. A category can belong to more than one role:
// full-stack frameworks (Next.js, Django…) cover both the browser UI and the server.
export const exploreRoles = [
  { id: "language", label: "Language", categories: ["language"] },
  { id: "frontend", label: "Browser UI", categories: ["frontend", "fullstack"] },
  { id: "backend", label: "Server", categories: ["backend", "fullstack"] },
  { id: "data", label: "Data", categories: ["database", "orm"] },
  { id: "ui", label: "UI styling", categories: ["ui"] },
  { id: "testing", label: "Testing", categories: ["testing"] },
  { id: "deployment", label: "Deployment", categories: ["hosting", "cloud", "devops"] },
  { id: "tooling", label: "Tooling", categories: ["tooling", "version-control", "api-tool"] },
] as const satisfies readonly { id: string; label: string; categories: readonly TechnologyCategory[] }[];

export type ExploreRoleId = (typeof exploreRoles)[number]["id"];

export function getExploreRole(id: string | null | undefined) {
  return exploreRoles.find((role) => role.id === id);
}

export function rolesForCategory(category: TechnologyCategory) {
  return exploreRoles.filter((role) => (role.categories as readonly TechnologyCategory[]).includes(category));
}

export function technologiesInRole(catalog: readonly Technology[], id: ExploreRoleId) {
  const role = getExploreRole(id);
  if (!role) return [];
  const categories = role.categories as readonly TechnologyCategory[];
  return catalog.filter((technology) => categories.includes(technology.category));
}
