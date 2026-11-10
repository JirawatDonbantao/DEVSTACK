import { stackRoles } from "@/types/domain";
import type { StackRole, StackState } from "@/types/domain";
import type { StackTechnology } from "@/types/domain";
import { importStackSelections } from "@/lib/stack-roles";
export type BuilderRole = StackRole;
export type BuilderState = StackState;
const safeSlug = /^[a-z0-9-]+$/;

export function serializeBuilderState(state: BuilderState) {
  const params = new URLSearchParams();
  for (const role of stackRoles) {
    const value = state[role];
    if (value && safeSlug.test(value)) params.set(role, value);
  }
  return params.toString();
}

/** Legacy syntax-only parser. New user-input boundaries use restoreBuilderState. */
export function parseBuilderState(params: URLSearchParams): BuilderState {
  const state: BuilderState = {};
  for (const role of stackRoles) {
    const value = params.get(role);
    if (value && safeSlug.test(value)) state[role] = value;
  }
  return state;
}

/** Strict query boundary; reports every discarded binding for recovery UX. */
export function restoreBuilderState(input: string | URLSearchParams, catalog: readonly StackTechnology[]) {
  const query = typeof input === "string" ? input : input.toString();
  const params = new URLSearchParams(query.length <= 2048 ? query : "");
  if (query.length > 2048 || [...params].length > 32) {
    return { state: {}, issues: [{ code: "oversized-query" as const, message: "Stack URL is too large; start with an empty stack." }] };
  }
  return importStackSelections([...params].map(([role, technologySlug]) => ({ role, technologySlug })), catalog);
}
