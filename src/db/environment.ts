import { loadEnvConfig } from "@next/env";

// Console development-branch mapping confirmed by Jirawat, 2026-10-15.
// Database/user names alone do not establish a Neon branch's identity.
export const developmentDatabaseTarget = {
  project: "devstack", branch: "development",
  hostname: "ep-odd-flower-aopnvxdw-pooler.c-2.ap-southeast-1.aws.neon.tech",
  database: "neondb", role: "neondb_owner",
} as const;

/** Never include the supplied value or an underlying URL-parser error in errors. */
export function validateDevelopmentDatabaseUrl(input: unknown): string {
  const invalid = () => new Error("DATABASE_URL is missing or invalid; configure the private local environment.");
  if (typeof input !== "string" || !input || input.length > 4096 || input !== input.trim()) throw invalid();
  let url: URL;
  try {
    url = new URL(input);
    if (!["postgres:", "postgresql:"].includes(url.protocol) || !url.username || !url.password || url.hash || (url.port && url.port !== "5432")) throw invalid();
    decodeURIComponent(url.password);
  } catch { throw invalid(); }
  if (url.hostname !== developmentDatabaseTarget.hostname || url.pathname !== `/${developmentDatabaseTarget.database}` || url.username !== developmentDatabaseTarget.role) {
    throw new Error("DATABASE_URL does not match the confirmed development target; no connection was attempted.");
  }
  const keys = [...url.searchParams.keys()];
  if (keys.some((key) => !["sslmode", "channel_binding"].includes(key)) || new Set(keys).size !== keys.length || !["require", "verify-full"].includes(url.searchParams.get("sslmode") ?? "") || (url.searchParams.has("channel_binding") && url.searchParams.get("channel_binding") !== "require")) throw invalid();
  return input;
}

/** Mirrors installed Next precedence without returning values or raw loader logs. */
export function loadDatabaseEnvironment(projectDir = process.cwd()): { loadedEnvFiles: string[] } {
  let failed = false;
  const result = loadEnvConfig(projectDir, process.env.NODE_ENV === "development", {
    info: () => {}, error: () => { failed = true; },
  });
  if (failed) throw new Error("Unable to load local environment files; check file access and syntax.");
  return { loadedEnvFiles: result.loadedEnvFiles.map((file) => file.path) };
}
