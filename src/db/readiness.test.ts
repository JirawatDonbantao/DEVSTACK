// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => {
  const statement = vi.fn((_strings: TemplateStringsArray) => ({ kind: "query" }));
  const transaction = vi.fn();
  return { statement, transaction, neon: vi.fn(() => Object.assign(statement, { transaction })) };
});
vi.mock("@neondatabase/serverless", () => ({ neon: mocks.neon }));
vi.mock("./environment", async (importOriginal) => ({
  ...await importOriginal<typeof import("./environment")>(),
  loadDatabaseEnvironment: () => ({ loadedEnvFiles: [".env.local"] }),
}));
import { checkDevelopmentDatabase } from "./readiness";
import { developmentDatabaseTarget } from "./environment";
const fixtureUrl = `postgresql://${developmentDatabaseTarget.role}:fixture-only@${developmentDatabaseTarget.hostname}/${developmentDatabaseTarget.database}?sslmode=require`;
afterEach(() => { vi.unstubAllEnvs(); vi.clearAllMocks(); });

describe("read-only development readiness", () => {
  it("rejects a mismatched endpoint before creating a driver or making a request", async () => {
    vi.stubEnv("DATABASE_URL", fixtureUrl.replace(developmentDatabaseTarget.hostname, "wrong.example.test"));
    await expect(checkDevelopmentDatabase()).rejects.toThrow(/confirmed development target/);
    expect(mocks.neon).not.toHaveBeenCalled();
  });
  it("runs only identity SELECT inside a read-only transaction and returns safe metadata", async () => {
    vi.stubEnv("DATABASE_URL", fixtureUrl);
    mocks.transaction.mockResolvedValue([[{ connection_test: 1, database_name: "neondb", role_name: "neondb_owner" }]]);
    const report = await checkDevelopmentDatabase();
    expect(mocks.statement).toHaveBeenCalledTimes(1);
    expect(mocks.statement.mock.calls[0]?.[0]).toEqual(expect.arrayContaining([expect.stringContaining("SELECT 1")]));
    expect(mocks.transaction).toHaveBeenCalledWith([{ kind: "query" }], expect.objectContaining({ readOnly: true, fetchOptions: { signal: expect.any(AbortSignal) } }));
    expect(report).toEqual({ status: "connected", ...developmentDatabaseTarget, loadedEnvFiles: [".env.local"], readOnly: true });
    expect(JSON.stringify(report)).not.toContain("fixture-only");
    expect(JSON.stringify(report)).not.toContain("postgresql://");
  });
  it("does not report success for an unexpected database/role response", async () => {
    vi.stubEnv("DATABASE_URL", fixtureUrl);
    mocks.transaction.mockResolvedValue([[{ connection_test: 1, database_name: "other", role_name: "other" }]]);
    await expect(checkDevelopmentDatabase()).rejects.toThrow(/identity/);
  });
  it("discards driver errors that could contain connection credentials", async () => {
    vi.stubEnv("DATABASE_URL", fixtureUrl);
    mocks.transaction.mockRejectedValue(new Error(`Sensitive fixture failure ${fixtureUrl}`));
    await expect(checkDevelopmentDatabase()).rejects.toThrow("Development database readiness failed; verify credentials and connectivity.");
  });
});
