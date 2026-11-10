// @vitest-environment node
import { afterAll, describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, rmdirSync, unlinkSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { validateDevelopmentDatabaseUrl } from "./environment";

const endpoint = "ep-odd-flower-aopnvxdw-pooler.c-2.ap-southeast-1.aws.neon.tech";
// Entirely synthetic credentials; never read the user's .env.local in these tests.
const fixtureUrl = `postgresql://neondb_owner:fixture-only@${endpoint}/neondb?sslmode=require&channel_binding=require`;
const testRoot = resolve("tmp/s07-environment-tests");
mkdirSync(testRoot, { recursive: true });
const directories: string[] = [];
afterAll(() => {
  for (const directory of directories) {
    for (const file of readdirSync(directory)) unlinkSync(join(directory, file));
    rmdirSync(directory);
  }
});

function loadFixture(files: Record<string, string>, nodeEnv: "development" | "production" | "test" = "development", inherited?: string) {
  const directory = mkdtempSync(join(testRoot, "fixture-"));
  directories.push(directory);
  for (const [name, contents] of Object.entries(files)) writeFileSync(join(directory, name), contents);
  const moduleUrl = pathToFileURL(resolve("src/db/environment.ts")).href;
  const script = `const imported = await import(${JSON.stringify(moduleUrl)}); const api = imported.default ?? imported; const report = api.loadDatabaseEnvironment(process.argv[1]); process.stdout.write(JSON.stringify({ value: process.env.S07_FIXTURE_VALUE ?? null, files: report.loadedEnvFiles, returnedKeys: Object.keys(report) }));`;
  return JSON.parse(execFileSync(process.execPath, ["--import", "tsx", "--input-type=module", "-e", script, directory], {
    cwd: process.cwd(), encoding: "utf8",
    env: { ...process.env, NODE_ENV: nodeEnv, DATABASE_URL: undefined, __NEXT_PROCESSED_ENV: undefined, S07_FIXTURE_VALUE: inherited },
    stdio: ["ignore", "pipe", "pipe"],
  }));
}

describe("confirmed Neon development target boundary", () => {
  it("accepts the confirmed endpoint plus database/role context", () => {
    expect(validateDevelopmentDatabaseUrl(fixtureUrl)).toBe(fixtureUrl);
  });
  it.each([undefined, "", "not-a-url", "https://example.test", null, 5])("rejects missing/invalid input with a value-free error", (input) => {
    expect(() => validateDevelopmentDatabaseUrl(input)).toThrow(/DATABASE_URL/);
  });
  it("rejects another endpoint even when database and role names match", () => {
    expect(() => validateDevelopmentDatabaseUrl(fixtureUrl.replace(endpoint, "ep-other.c-2.ap-southeast-1.aws.neon.tech"))).toThrow(/confirmed development target/);
    expect(() => validateDevelopmentDatabaseUrl(fixtureUrl.replace(endpoint, `${endpoint}.example.test`))).toThrow(/confirmed development target/);
  });
  it("rejects database/role mismatch and transport or query overrides", () => {
    for (const input of [fixtureUrl.replace("/neondb?", "/other?"), fixtureUrl.replace("neondb_owner:", "other:"), fixtureUrl.replace("sslmode=require", "sslmode=disable"), `${fixtureUrl}&host=other`, `${fixtureUrl}&sslmode=disable`, `${fixtureUrl}#fragment`, fixtureUrl.replace(endpoint, `${endpoint}:4444`)]) {
      expect(() => validateDevelopmentDatabaseUrl(input)).toThrow();
    }
  });
  it("does not include supplied credentials or raw input in errors", () => {
    try { validateDevelopmentDatabaseUrl(fixtureUrl.replace(endpoint, "wrong.example.test")); } catch (error) {
      expect(String(error)).not.toContain("fixture-only");
      expect(String(error)).not.toContain("postgresql://");
      expect(String(error)).not.toContain("wrong.example.test");
    }
  });
});

describe("actual installed @next/env loading in isolated child processes", () => {
  const files = { ".env": "S07_FIXTURE_VALUE=base", ".env.development": "S07_FIXTURE_VALUE=development", ".env.local": "S07_FIXTURE_VALUE=local", ".env.development.local": "S07_FIXTURE_VALUE=development-local", ".env.example": "S07_FIXTURE_VALUE=example" };
  const precedenceCases: { name: string; files: Record<string, string>; inherited?: string; expected: string }[] = [
    { name: "process before files", files, inherited: "inherited", expected: "inherited" },
    { name: "mode-local before local", files, expected: "development-local" },
    { name: "local before mode", files: { ".env.local": files[".env.local"], ".env.development": files[".env.development"], ".env": files[".env"] }, expected: "local" },
    { name: "mode before base", files: { ".env.development": files[".env.development"], ".env": files[".env"] }, expected: "development" },
    { name: "base fallback", files: { ".env": files[".env"] }, expected: "base" },
  ];
  it.each(precedenceCases)("preserves $name precedence", ({ files: fixtureFiles, inherited, expected }) => {
    expect(loadFixture(fixtureFiles, "development", inherited).value).toBe(expected);
  });
  it("selects production-mode files without treating the DB as a production target", () => {
    expect(loadFixture({ ".env.production": "S07_FIXTURE_VALUE=production", ".env.development": files[".env.development"] }, "production").value).toBe("production");
  });
  it("excludes .env.local in test mode", () => {
    expect(loadFixture({ ".env.local": files[".env.local"], ".env.test": "S07_FIXTURE_VALUE=test" }, "test").value).toBe("test");
  });
  it("never treats .env.example as runtime", () => {
    expect(loadFixture({ ".env.example": files[".env.example"] }).value).toBeNull();
  });
  it("returns filenames only, never contents or combined environment", () => {
    const result = loadFixture({ ".env.local": files[".env.local"] });
    expect(result.files).toEqual([".env.local"]);
    expect(result.returnedKeys).toEqual(["loadedEnvFiles"]);
  });
});
