// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { loadMigrationManifest, applyMigrationManifest, type MigrationClient, type MigrationManifest } from "./migration-runner";

const target = { database: "test_only_database", role: "test_only_role" };
const temporary: string[] = [];
afterEach(() => {
  for (const directory of temporary.splice(0)) {
    if (!resolve(directory).startsWith(join(tmpdir(), "devstack-migration-"))) throw new Error("Unsafe temporary cleanup path");
    rmSync(directory, { recursive: true, force: true });
  }
});
function fixtureDirectory() {
  const directory = mkdtempSync(join(tmpdir(), "devstack-migration-"));
  temporary.push(directory);
  cpSync(resolve("drizzle"), join(directory, "drizzle"), { recursive: true });
  return directory;
}
function fakeClient(manifest: MigrationManifest, applied = 0) {
  const calls: { sql: string; values?: unknown[] }[] = [];
  let journalExists = applied > 0;
  let onError = () => {};
  const state = {
    journal: manifest.migrations.slice(0, applied).map((migration, index) => ({ id: index + 1, hash: migration.hash, created_at: String(migration.when) })),
    fault: (_sql: string) => false,
    rollbackFails: false,
    catalogMutation: (_catalog: MigrationManifest["migrations"][number]["catalog"]) => {},
    identity: { ...target },
    beforeLock: async () => {},
  };
  const client: MigrationClient = {
    connect: vi.fn(async () => {}),
    end: vi.fn(async () => {}),
    onError: vi.fn((listener) => { onError = listener; }),
    query: vi.fn(async (sql, values) => {
      calls.push({ sql, values });
      if (state.fault(sql) || (sql === "ROLLBACK" && state.rollbackFails)) throw new Error("TEST_ONLY_RAW_SECRET_MUST_NOT_ESCAPE");
      if (sql.includes("pg_advisory_xact_lock")) await state.beforeLock();
      if (sql.includes("/* identity */")) return { rows: [{ ...state.identity }] };
      if (sql.includes("/* catalog:")) {
        const latest = state.journal.length ? manifest.migrations[state.journal.length - 1].catalog : { objects: [], columns: [], constraints: [], indexes: [] };
        const catalog = structuredClone(latest);
        state.catalogMutation(catalog);
        const section = /catalog:(objects|columns|constraints|indexes)/.exec(sql)?.[1] as keyof typeof catalog;
        return { rows: catalog[section] };
      }
      if (sql.startsWith('SELECT "id", "hash", "created_at"')) return { rows: structuredClone(state.journal) };
      if (sql.startsWith('CREATE TABLE "drizzle"."__drizzle_migrations"')) {
        if (journalExists) throw new Error("Duplicate journal");
        journalExists = true;
      }
      if (sql.startsWith('INSERT INTO "drizzle"."__drizzle_migrations"')) {
        state.journal.push({ id: state.journal.length + 1, hash: String(values?.[0]), created_at: String(values?.[1]) });
      }
      return { rows: [] };
    }),
  };
  return { client, calls, state, emitError: () => onError() };
}

describe("local migration manifest admission", () => {
  it("loads the two reviewed artifacts and expected structural catalog without driver/env imports", () => {
    const manifest = loadMigrationManifest();
    expect(manifest.migrations.map((migration) => migration.tag)).toEqual(["0000_magical_thunderbolt_ross", "0001_reviewed_content_v1"]);
    expect(manifest.migrations[0].hash).toBe("01fb865977f5277634dc8b447e6e224590cfcbe1da9d5ca3b63d8185815fdd99");
    expect(manifest.migrations[1].statements).toHaveLength(144);
    expect(manifest.migrations[1].catalog.objects.some((row) => row.schema === "drizzle" && row.name === "__drizzle_migrations")).toBe(true);
  });
  it.each(["duplicate index", "nonmonotonic time", "path traversal", "missing file", "snapshot lineage", "transaction SQL"])("rejects %s locally", (scenario) => {
    const directory = fixtureDirectory();
    const path = join(directory, "drizzle/meta/_journal.json");
    const journal = JSON.parse(readFileSync(path, "utf8"));
    if (scenario === "duplicate index") journal.entries[1].idx = 0;
    if (scenario === "nonmonotonic time") journal.entries[1].when = journal.entries[0].when;
    if (scenario === "path traversal") journal.entries[1].tag = "../private";
    if (scenario === "missing file") journal.entries[1].tag = "0001_missing";
    writeFileSync(path, JSON.stringify(journal));
    if (scenario === "snapshot lineage") {
      const path = join(directory, "drizzle/meta/0001_snapshot.json");
      const snapshot = JSON.parse(readFileSync(path, "utf8")); snapshot.prevId = "wrong";
      writeFileSync(path, JSON.stringify(snapshot));
    }
    if (scenario === "transaction SQL") writeFileSync(join(directory, "drizzle/0001_reviewed_content_v1.sql"), "COMMIT;");
    expect(() => loadMigrationManifest(directory)).toThrow("Invalid local migration manifest");
  });
});

describe("injected interactive migration runner (no database)", () => {
  it.each([0, 1, 2])("uses one locked transaction for applied-prefix length %s", async (applied) => {
    const manifest = loadMigrationManifest();
    const { client, calls } = fakeClient(manifest, applied);
    const result = await applyMigrationManifest(manifest, () => client, target);
    expect(result).toEqual({ applied: 2 - applied, total: 2 });
    const sql = calls.map((call) => call.sql);
    expect(sql[0]).toBe("BEGIN ISOLATION LEVEL READ COMMITTED");
    expect(sql).toContain("SET LOCAL lock_timeout = '5s'");
    expect(sql).toContain("SET LOCAL statement_timeout = '60s'");
    expect(sql).toContain("SET LOCAL idle_in_transaction_session_timeout = '60s'");
    expect(sql).toContain("SET LOCAL search_path = public");
    const lock = sql.findIndex((query) => query.includes("pg_advisory_xact_lock"));
    const catalog = sql.findIndex((query) => query.includes("/* catalog:"));
    expect(lock).toBeGreaterThan(0);
    expect(catalog).toBeGreaterThan(lock);
    expect(sql.filter((query) => query === "COMMIT")).toHaveLength(1);
    expect(sql.at(-1)).toBe("COMMIT");
    expect(sql).not.toContain("ROLLBACK");
    const inserts = calls.filter((call) => call.sql.startsWith('INSERT INTO "drizzle"."__drizzle_migrations"'));
    expect(inserts.map((call) => call.values)).toEqual(manifest.migrations.slice(applied).map((migration) => [migration.hash, migration.when]));
    for (const migration of manifest.migrations.slice(applied)) {
      const insert = calls.findIndex((call) => call.values?.[0] === migration.hash);
      for (const statement of migration.statements) expect(sql.indexOf(statement)).toBeLessThan(insert);
    }
    expect(client.connect).toHaveBeenCalledOnce();
    expect(client.end).toHaveBeenCalledOnce();
  });

  it("revalidates a mutated plan before constructing the client", async () => {
    const manifest = loadMigrationManifest(); manifest.migrations[0].hash = "invalid";
    const createClient = vi.fn();
    await expect(applyMigrationManifest(manifest, createClient, target)).rejects.toMatchObject({ outcome: "not-applied" });
    expect(createClient).not.toHaveBeenCalled();
  });

  it.each(["wrong identity", "hash mismatch", "time mismatch", "duplicate entry", "unknown migration", "reordered entries", "null timestamp", "dirty catalog", "missing column", "invalid index", "unenforced constraint"])("rejects %s before DDL or journal writes", async (scenario) => {
    const manifest = loadMigrationManifest();
    const { client, calls, state } = fakeClient(manifest, 1);
    if (scenario === "wrong identity") state.identity.role = "wrong";
    if (scenario === "hash mismatch") state.journal[0].hash = "0".repeat(64);
    if (scenario === "time mismatch") state.journal[0].created_at = "1";
    if (scenario === "duplicate entry") state.journal.push({ ...state.journal[0] });
    if (scenario === "unknown migration") state.journal.push({ id: 2, hash: "0".repeat(64), created_at: "2" });
    if (scenario === "reordered entries") state.journal.unshift({ id: 2, hash: manifest.migrations[1].hash, created_at: String(manifest.migrations[1].when) });
    if (scenario === "null timestamp") state.journal[0].created_at = "null";
    if (scenario === "dirty catalog") state.catalogMutation = (catalog) => { catalog.objects.push({ schema: "public", name: "unknown_table", kind: "table", safe: true }); };
    if (scenario === "missing column") state.catalogMutation = (catalog) => { catalog.columns.pop(); };
    if (scenario === "invalid index") state.catalogMutation = (catalog) => { catalog.indexes[0].valid = false; };
    if (scenario === "unenforced constraint") state.catalogMutation = (catalog) => { catalog.constraints[0].enforced = false; };
    await expect(applyMigrationManifest(manifest, () => client, target)).rejects.toMatchObject({ outcome: "rolled-back" });
    expect(calls.some((call) => /^(?:CREATE|ALTER|UPDATE|INSERT)/.test(call.sql))).toBe(false);
    expect(calls.at(-1)?.sql).toBe("ROLLBACK");
    expect(client.end).toHaveBeenCalledOnce();
  });

  it("refuses unjournaled legacy objects rather than adopting/resetting", async () => {
    const manifest = loadMigrationManifest();
    const { client, calls, state } = fakeClient(manifest);
    state.catalogMutation = (catalog) => { catalog.objects.push({ schema: "public", name: "technologies", kind: "table", safe: true }); };
    await expect(applyMigrationManifest(manifest, () => client, target)).rejects.toMatchObject({ outcome: "rolled-back" });
    expect(calls.some((call) => call.sql.startsWith("CREATE"))).toBe(false);
  });
  it("rejects a matching but empty existing journal instead of adopting a partial bootstrap", async () => {
    const manifest = loadMigrationManifest();
    const { client, calls, state } = fakeClient(manifest);
    state.catalogMutation = (catalog) => {
      for (const section of ["objects", "columns", "constraints", "indexes"] as const) {
        catalog[section] = manifest.migrations[0].catalog[section].filter((row) => row.schema === "drizzle");
      }
    };
    await expect(applyMigrationManifest(manifest, () => client, target)).rejects.toMatchObject({ outcome: "rolled-back" });
    expect(calls.some((call) => /^(CREATE|INSERT|ALTER|UPDATE)/.test(call.sql))).toBe(false);
  });
  it("validates journal structure before trusting its rows, and allows legitimate serial gaps", async () => {
    const manifest = loadMigrationManifest();
    const dirty = fakeClient(manifest, 1);
    dirty.state.catalogMutation = (catalog) => {
      const column = catalog.columns.find((row) => row.schema === "drizzle" && row.name === "created_at");
      if (column) column.type = "text";
    };
    await expect(applyMigrationManifest(manifest, () => dirty.client, target)).rejects.toMatchObject({ outcome: "rolled-back" });
    expect(dirty.calls.some((call) => call.sql.startsWith('SELECT "id", "hash", "created_at"'))).toBe(false);
    const valid = fakeClient(manifest, 2);
    valid.state.journal[0].id = 7; valid.state.journal[1].id = 12;
    await expect(applyMigrationManifest(manifest, () => valid.client, target)).resolves.toEqual({ applied: 0, total: 2 });
  });

  it.each(["BEGIN", "advisory", "DDL", "archive", "journal insert", "final catalog"])("rolls back %s failure and never reports success", async (stage) => {
    const manifest = loadMigrationManifest();
    const { client, calls, state } = fakeClient(manifest);
    let catalogReads = 0;
    state.fault = (sql) => {
      if (sql.includes("/* catalog:objects */")) catalogReads++;
      return (stage === "BEGIN" && sql.startsWith("BEGIN")) || (stage === "advisory" && sql.includes("pg_advisory")) ||
        (stage === "DDL" && sql.startsWith('CREATE TABLE "categories"')) || (stage === "archive" && sql.includes('UPDATE "technologies" SET "legacy_popularity"')) ||
        (stage === "journal insert" && sql.startsWith("INSERT")) || (stage === "final catalog" && sql.includes("/* catalog:") && catalogReads > 1);
    };
    const failure = await applyMigrationManifest(manifest, () => client, target).catch((error: unknown) => error);
    expect(failure).toMatchObject({ outcome: stage === "BEGIN" ? "not-applied" : "rolled-back" });
    expect(String(failure)).not.toContain("TEST_ONLY_RAW_SECRET");
    expect(calls.some((call) => call.sql === "COMMIT")).toBe(false);
    if (stage !== "BEGIN") expect(calls.at(-1)?.sql).toBe("ROLLBACK");
    expect(client.end).toHaveBeenCalledOnce();
  });

  it("treats a lost COMMIT response as unknown without claiming rollback", async () => {
    const manifest = loadMigrationManifest();
    const { client, calls, state } = fakeClient(manifest);
    state.fault = (sql) => sql === "COMMIT";
    await expect(applyMigrationManifest(manifest, () => client, target)).rejects.toMatchObject({ outcome: "unknown" });
    expect(calls.some((call) => call.sql === "ROLLBACK")).toBe(false);
    expect(client.end).toHaveBeenCalledOnce();
  });
  it("preserves unknown outcome when rollback also fails", async () => {
    const manifest = loadMigrationManifest();
    const { client, state } = fakeClient(manifest);
    state.fault = (sql) => sql.startsWith("CREATE TABLE");
    state.rollbackFails = true;
    await expect(applyMigrationManifest(manifest, () => client, target)).rejects.toMatchObject({ outcome: "unknown" });
    expect(client.end).toHaveBeenCalledOnce();
  });
  it("distinguishes acknowledged commit from failed cleanup", async () => {
    const manifest = loadMigrationManifest();
    const { client } = fakeClient(manifest);
    vi.mocked(client.end).mockRejectedValueOnce(new Error("TEST_ONLY_RAW_SECRET"));
    await expect(applyMigrationManifest(manifest, () => client, target)).rejects.toMatchObject({ outcome: "committed" });
  });
  it("closes a failed connection and latches asynchronous client errors", async () => {
    const manifest = loadMigrationManifest();
    const first = fakeClient(manifest);
    vi.mocked(first.client.connect).mockRejectedValueOnce(new Error("TEST_ONLY_RAW_SECRET"));
    await expect(applyMigrationManifest(manifest, () => first.client, target)).rejects.toMatchObject({ outcome: "not-applied" });
    expect(first.client.end).toHaveBeenCalledOnce();
    const second = fakeClient(manifest);
    second.state.beforeLock = async () => { second.emitError(); };
    await expect(applyMigrationManifest(manifest, () => second.client, target)).rejects.toMatchObject({ outcome: "rolled-back" });
  });
  it("waits for lock acknowledgement before inspecting shared state (protocol mock only)", async () => {
    const manifest = loadMigrationManifest();
    const first = fakeClient(manifest, 2); const second = fakeClient(manifest, 2);
    let release = () => {};
    second.state.beforeLock = () => new Promise<void>((resolve) => { release = resolve; });
    const waiting = applyMigrationManifest(manifest, () => second.client, target);
    await vi.waitFor(() => expect(second.calls.some((call) => call.sql.includes("pg_advisory"))).toBe(true));
    expect(second.calls.some((call) => call.sql.includes("/* catalog:"))).toBe(false);
    await applyMigrationManifest(manifest, () => first.client, target);
    release();
    await waiting;
    // The mock tests sequencing only; PostgreSQL concurrency/locking stays S11.
  });
  it("explicitly limits catalog inspection to structure, leaving actual CHECK/index definitions for S11", async () => {
    const manifest = loadMigrationManifest();
    const { client, calls } = fakeClient(manifest, 2);
    await applyMigrationManifest(manifest, () => client, target);
    const checks = manifest.migrations[1].catalog.constraints.filter((row) => row.type === "c");
    expect(checks.length).toBeGreaterThan(0);
    for (const check of checks) expect(check).not.toHaveProperty("definition");
    const partialIndexes = manifest.migrations[1].catalog.indexes.filter((row) => row.predicate);
    expect(partialIndexes.length).toBeGreaterThan(0);
    for (const index of partialIndexes) expect(index.predicate).toBe(true);
    const constraintQuery = calls.find((call) => call.sql.includes("catalog:constraints"))?.sql;
    expect(constraintQuery).not.toContain("pg_get_constraintdef");
    const indexQuery = calls.find((call) => call.sql.includes("catalog:indexes"))?.sql;
    expect(indexQuery).not.toContain("pg_get_indexdef");
    // CHECK(true) with the same name, or a changed partial predicate, can share
    // this projection. This mock pass is not full drift detection or DB safety.
  });
});
