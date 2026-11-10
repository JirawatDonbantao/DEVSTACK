// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { transformSync } from "esbuild";

const commands = [
  { name: "seed", message: "Database seed is disabled until the reviewed-content atomic writer is ready in S09. No connection was attempted." },
] as const;

const scenarios = [
  { name: "no configuration", args: [], env: {} },
  { name: "configured environment", args: [], env: { DATABASE_URL: "TEST_ONLY_NOT_A_CONNECTION" } },
  { name: "apply flag", args: ["--apply"], env: { DATABASE_URL: "TEST_ONLY_NOT_A_CONNECTION" } },
  { name: "force flag", args: ["--force"], env: { DATABASE_URL: "TEST_ONLY_NOT_A_CONNECTION" } },
  { name: "apply/force flags", args: ["--apply", "--force"], env: { DATABASE_URL: "TEST_ONLY_NOT_A_CONNECTION" } },
];

describe("disabled database CLI admission", () => {
  for (const command of commands) {
    it.each(scenarios)(`${command.name} refuses $name before any dependency or environment access`, (scenario) => {
      const host = { exitCode: process.exitCode, argv: process.argv, env: process.env, error: console.error };
      const dependencyImport = vi.fn((id: string) => { throw new Error(`Forbidden CLI dependency import: ${id}`); });
      const environmentAccess = vi.fn(() => { throw new Error("Forbidden CLI environment access"); });
      const network = vi.fn(() => { throw new Error("Forbidden CLI network access"); });
      const commandProcess = {
        argv: ["node", `src/db/${command.name}.ts`, ...scenario.args],
        env: new Proxy(scenario.env, { get: environmentAccess, has: environmentAccess, ownKeys: environmentAccess }),
        exitCode: undefined as number | undefined,
      };
      const output = { error: vi.fn(), log: vi.fn(), warn: vi.fn() };
      const commandModule = { exports: {} };
      const compiled = transformSync(readFileSync(`src/db/${command.name}.ts`, "utf8"), {
        loader: "ts", format: "cjs", target: "node24",
      });

      // Intercept imports before evaluating the real command, including on RED.
      // No app client, env loader, or driver module can execute in this context.
      try {
        expect(() => runInNewContext(compiled.code, {
          require: dependencyImport, process: commandProcess, console: output,
          fetch: network, WebSocket: network, module: commandModule, exports: commandModule.exports,
        }, { timeout: 1000 })).not.toThrow();
        expect(commandProcess.exitCode).toBe(1);
        expect(output.error).toHaveBeenCalledExactlyOnceWith(command.message);
        expect(output.log).not.toHaveBeenCalled();
        expect(output.warn).not.toHaveBeenCalled();
        expect(dependencyImport).not.toHaveBeenCalled();
        expect(environmentAccess).not.toHaveBeenCalled();
        expect(network).not.toHaveBeenCalled();
      } finally {
        // Globals belong to the isolated context; never print the host env.
        expect(process.exitCode === host.exitCode).toBe(true);
        expect(process.argv === host.argv).toBe(true);
        expect(process.env === host.env).toBe(true);
        expect(console.error === host.error).toBe(true);
      }
    });
  }
});

async function migrationCommand(args: string[], failure?: "manifest" | "target" | "unknown" | "committed") {
  const output = { error: vi.fn(), log: vi.fn(), warn: vi.fn() };
  const environmentAccess = vi.fn(() => {
    if (args.length !== 1 || args[0] !== "--apply") throw new Error("Forbidden environment access");
    return "TEST_ONLY_SECRET_URL";
  });
  const commandProcess = { argv: ["node", "src/db/migrate.ts", ...args], env: new Proxy({}, { get: environmentAccess, ownKeys: () => { throw new Error("Forbidden environment enumeration"); } }), exitCode: undefined as number | undefined };
  const manifest = { migrations: [{ idx: 0, tag: "0000_test_only", hash: "0".repeat(64), statements: ["TEST ONLY"] }] };
  const load = vi.fn(() => { if (failure === "manifest") throw new Error("TEST_ONLY_SECRET"); return manifest; });
  const validateTarget = vi.fn(() => { if (failure === "target") throw new Error("TEST_ONLY_SECRET"); return "TEST_ONLY_VALIDATED_URL"; });
  const loadEnv = vi.fn();
  const constructor = vi.fn(function () { return { connect: vi.fn(), query: vi.fn(), end: vi.fn(), on: vi.fn() }; });
  const apply = vi.fn(async (_manifest: unknown, factory: () => unknown) => {
    factory();
    if (failure === "unknown" || failure === "committed") throw { outcome: failure, message: "TEST_ONLY_SECRET" };
    return { applied: 1, total: 1 };
  });
  const dependency = vi.fn((id: string) => {
    if (id === "./migration-runner") return { loadMigrationManifest: load, applyMigrationManifest: apply };
    if (id === "./environment") return { loadDatabaseEnvironment: loadEnv, validateDevelopmentDatabaseUrl: validateTarget, developmentDatabaseTarget: { database: "test_only_database", role: "test_only_role" } };
    if (id === "@neondatabase/serverless") return { Client: constructor };
    throw new Error("Forbidden dependency");
  });
  const commandModule = { exports: {} };
  const compiled = transformSync(readFileSync("src/db/migrate.ts", "utf8"), { loader: "ts", format: "cjs", target: "node24", supported: { "dynamic-import": false } });
  runInNewContext(compiled.code, { require: dependency, process: commandProcess, console: output, module: commandModule, exports: commandModule.exports }, { timeout: 1000 });
  await new Promise<void>((resolve) => setImmediate(resolve));
  return { output, environmentAccess, process: commandProcess, dependency, load, apply, loadEnv, validateTarget, constructor };
}

describe("migration CLI local-plan and explicit-apply admission", () => {
  it.each([[], ["--plan"]].map((args) => ({ args, label: JSON.stringify(args) })))("plans locally for $label without environment/driver access", async ({ args }) => {
    const result = await migrationCommand(args);
    expect(result.process.exitCode).toBeUndefined();
    expect(result.output.log).toHaveBeenCalledOnce();
    expect(result.output.error).not.toHaveBeenCalled();
    expect(result.dependency.mock.calls.map(([name]) => name)).toEqual(["./migration-runner"]);
    expect(result.environmentAccess).not.toHaveBeenCalled();
    expect(result.constructor).not.toHaveBeenCalled();
    expect(result.apply).not.toHaveBeenCalled();
  });
  it.each([["--force"], ["--apply", "--force"], ["--apply", "--plan"], ["--plan", "--plan"], ["--help"]].map((args) => ({ args, label: JSON.stringify(args) })))("rejects $label before imports/environment access", async ({ args }) => {
    const result = await migrationCommand(args);
    expect(result.process.exitCode).toBe(1);
    expect(result.dependency).not.toHaveBeenCalled();
    expect(result.environmentAccess).not.toHaveBeenCalled();
    expect(result.output.log).not.toHaveBeenCalled();
  });
  it("validates the local manifest before loading environment", async () => {
    const result = await migrationCommand(["--apply"], "manifest");
    expect(result.process.exitCode).toBe(1);
    expect(result.loadEnv).not.toHaveBeenCalled();
    expect(result.constructor).not.toHaveBeenCalled();
    expect(JSON.stringify(result.output.error.mock.calls)).not.toContain("TEST_ONLY_SECRET");
  });
  it("rejects an invalid target before driver import or Client construction", async () => {
    const result = await migrationCommand(["--apply"], "target");
    expect(result.process.exitCode).toBe(1);
    expect(result.constructor).not.toHaveBeenCalled();
    expect(result.dependency.mock.calls.map(([name]) => name)).not.toContain("@neondatabase/serverless");
  });
  it("constructs only the CLI Client after confirmed target validation (mock only)", async () => {
    const result = await migrationCommand(["--apply"]);
    expect(result.process.exitCode).toBeUndefined();
    expect(result.load.mock.invocationCallOrder[0]).toBeLessThan(result.loadEnv.mock.invocationCallOrder[0]);
    expect(result.validateTarget.mock.invocationCallOrder[0]).toBeLessThan(result.constructor.mock.invocationCallOrder[0]);
    expect(result.constructor).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ connectionString: "TEST_ONLY_VALIDATED_URL", connectionTimeoutMillis: 5000, query_timeout: 65000 }));
    expect(JSON.stringify(result.output.log.mock.calls)).not.toContain("TEST_ONLY_VALIDATED_URL");
  });
  it.each(["unknown", "committed"] as const)("reports %s outcome without exposing raw errors or false success", async (failure) => {
    const result = await migrationCommand(["--apply"], failure);
    expect(result.process.exitCode).toBe(1);
    expect(result.output.log).not.toHaveBeenCalled();
    expect(JSON.stringify(result.output.error.mock.calls)).not.toContain("TEST_ONLY_SECRET");
    expect(JSON.stringify(result.output.error.mock.calls)).toContain(failure === "unknown" ? "unknown" : "commit");
  });
});
