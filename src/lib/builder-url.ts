const roles = ["language", "frontend", "backend", "database", "orm", "ui", "testing", "deployment"] as const;
export type BuilderRole = (typeof roles)[number];
export type BuilderState = Partial<Record<BuilderRole, string>>;
const safeSlug = /^[a-z0-9-]+$/;

export function serializeBuilderState(state: BuilderState) {
  const params = new URLSearchParams();
  for (const role of roles) {
    const value = state[role];
    if (value && safeSlug.test(value)) params.set(role, value);
  }
  return params.toString();
}

export function parseBuilderState(params: URLSearchParams): BuilderState {
  const state: BuilderState = {};
  for (const role of roles) {
    const value = params.get(role);
    if (value && safeSlug.test(value)) state[role] = value;
  }
  return state;
}
