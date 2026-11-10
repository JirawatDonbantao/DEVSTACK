import { stackRoles } from "@/types/domain";
import type { StackRole, StackState, StackTechnology } from "@/types/domain";
import { isSlug } from "@/lib/validation";

export type StackIssue = {
  code: "unknown-role" | "unknown-technology" | "ineligible-role" | "duplicate-role" | "duplicate-technology" | "redundant-coverage" | "invalid-slug" | "oversized-query";
  role?: string;
  technologySlug?: string;
  message: string;
};

const roleAliases: Record<string, StackRole> = { framework: "frontend", fullstack: "frontend", hosting: "deployment", cloud: "deployment", "css/ui": "ui" };

export function resolveStackRole(value: string): StackRole | undefined {
  const normalized = value.trim().toLowerCase();
  return stackRoles.find((role) => role === normalized)
    ?? (Object.hasOwn(roleAliases, normalized) ? roleAliases[normalized] : undefined);
}

export function importStackSelections(
  selections: readonly { role: string; technologySlug: string }[],
  catalog: readonly StackTechnology[],
): { state: StackState; issues: StackIssue[] } {
  const state: StackState = {};
  const issues: StackIssue[] = [];
  const seenRoles = new Set<StackRole>();

  for (const selection of selections) {
    const role = resolveStackRole(selection.role);
    if (!role) {
      issues.push({ code: "unknown-role", role: selection.role, message: `Unknown stack role: ${selection.role}` });
      continue;
    }
    if (seenRoles.has(role)) {
      delete state[role];
      issues.push({ code: "duplicate-role", role, message: `Duplicate selection for ${role}; choose one technology.` });
      continue;
    }
    seenRoles.add(role);
    if (!isSlug(selection.technologySlug)) {
      issues.push({ code: "invalid-slug", role, message: `Invalid technology slug for ${role}.` });
      continue;
    }
    const technology = catalog.find((item) => item.slug === selection.technologySlug);
    if (!technology) {
      issues.push({ code: "unknown-technology", role, technologySlug: selection.technologySlug, message: `Unknown technology: ${selection.technologySlug}` });
    } else if (!technology.eligibleRoles.includes(role)) {
      issues.push({ code: "ineligible-role", role, technologySlug: selection.technologySlug, message: `${selection.technologySlug} is not eligible for ${role}.` });
    } else {
      state[role] = selection.technologySlug;
    }
  }
  const selectedTechnologies = new Map<string, StackRole>();
  for (const role of stackRoles) {
    const slug = state[role];
    if (!slug) continue;
    const existingRole = selectedTechnologies.get(slug);
    if (!existingRole) { selectedTechnologies.set(slug, role); continue; }
    const redundant = existingRole === "frontend" && role === "backend" && catalog.find((item) => item.slug === slug)?.covers?.includes("backend");
    delete state[role];
    issues.push({
      code: redundant ? "redundant-coverage" : "duplicate-technology", role, technologySlug: slug,
      message: redundant ? `${slug} already covers backend from frontend; the redundant backend binding was removed.` : `${slug} is already selected for ${existingRole}; choose one role for this technology.`,
    });
  }
  return { state, issues };
}

export function getStackCoverage(state: StackState, catalog: readonly StackTechnology[]) {
  const frontend = catalog.find((item) => item.slug === state.frontend);
  const redundantBackend = Boolean(state.frontend && state.frontend === state.backend && frontend?.covers?.includes("backend"));
  const selected = stackRoles.filter((role) => Boolean(state[role]) && !(role === "backend" && redundantBackend));
  const implicit = frontend?.covers?.filter((role) => !selected.includes(role)) ?? [];
  const architecture = state.frontend && state.backend && !redundantBackend ? "separate-backend"
    : implicit.includes("backend") ? "integrated"
    : state.backend && !state.frontend ? "api" : "partial";
  return { selected, implicit, architecture };
}
