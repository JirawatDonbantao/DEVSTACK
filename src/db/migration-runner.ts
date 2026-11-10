import { readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { createHash } from "node:crypto";
import { readMigrationFiles } from "drizzle-orm/migrator";

type Row = Record<string, unknown>;
type Catalog = { objects: Row[]; columns: Row[]; constraints: Row[]; indexes: Row[] };
type Migration = { idx: number; tag: string; when: number; hash: string; sql: string; statements: string[]; snapshot: Row; catalog: Catalog };
export type MigrationManifest = { migrations: Migration[] };
export type MigrationClient = {
  connect(): Promise<void>;
  query(sql: string, values?: unknown[]): Promise<{ rows: Row[] }>;
  onError(listener: () => void): void;
  end(): Promise<void>;
};
type Outcome = "not-applied" | "rolled-back" | "unknown" | "committed";
export class MigrationRunError extends Error {
  constructor(public readonly outcome: Outcome, message: string) { super(message); this.name = "MigrationRunError"; }
}
const invalidManifest = () => new MigrationRunError("not-applied", "Invalid local migration manifest");
function record(value: unknown): Row {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw invalidManifest();
  return value as Row;
}
const records = (value: unknown) => Object.values(record(value)).map(record);
function identifier(value: unknown): string {
  if (typeof value !== "string" || !/^[a-z_][a-z0-9_]{0,127}$/.test(value)) throw invalidManifest();
  return value;
}
function strings(value: unknown): string[] {
  if (!Array.isArray(value) || value.length > 64) throw invalidManifest();
  return value.map(identifier);
}
function bool(value: unknown): boolean { if (typeof value !== "boolean") throw invalidManifest(); return value; }
const pgName = (value: string) => value.slice(0, 63); // All accepted identifiers are ASCII.
const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");

// Policy for the current trusted artifacts, not a parser/sandbox for arbitrary SQL.
function migrationStatements(source: string): string[] {
  return source.split("--> statement-breakpoint").map((chunk) => chunk.trim()).filter((chunk) => {
    const code = chunk.replace(/'(?:[^']|'')*'|"(?:[^"]|"")*"/g, "VALUE").replace(/--[^\r\n]*/g, "").trim();
    if (!code) return false;
    if (!/^(?:CREATE TABLE|CREATE (?:UNIQUE )?INDEX|ALTER TABLE|UPDATE)\b/i.test(code) ||
      (code.match(/;/g)?.length !== 1) || !code.endsWith(";") ||
      /\b(?:BEGIN|COMMIT|ROLLBACK|CONCURRENTLY|GRANT|REVOKE|TRUNCATE|DELETE\s+FROM|DROP\s+(?:TABLE|COLUMN|SCHEMA)|RENAME|RESTART)\b|\/\*|\$\$/i.test(code)) throw invalidManifest();
    return true;
  });
}
function journalCatalog(): Catalog {
  return {
    objects: [{ schema: "drizzle", name: "__drizzle_migrations", kind: "table", safe: true }, { schema: "drizzle", name: "__drizzle_migrations_id_seq", kind: "sequence", safe: true }],
    columns: [
      { schema: "drizzle", table: "__drizzle_migrations", name: "id", type: "integer", notNull: true, defaultSql: "nextval('__drizzle_migrations_id_seq'::regclass)" },
      { schema: "drizzle", table: "__drizzle_migrations", name: "hash", type: "text", notNull: true, defaultSql: null },
      { schema: "drizzle", table: "__drizzle_migrations", name: "created_at", type: "bigint", notNull: false, defaultSql: null },
    ],
    constraints: [{ schema: "drizzle", table: "__drizzle_migrations", name: "__drizzle_migrations_pkey", type: "p", columns: ["id"], targetSchema: null, targetTable: null, targetColumns: [], onDelete: "", onUpdate: "", valid: true, enforced: true, deferrable: false }],
    indexes: [{ schema: "drizzle", table: "__drizzle_migrations", name: "__drizzle_migrations_pkey", unique: true, valid: true, ready: true, predicate: false, expression: false, columns: ["id"], method: "btree" }],
  };
}
function catalogForSnapshot(snapshot: Row): Catalog {
  if (snapshot.version !== "7" || snapshot.dialect !== "postgresql") throw invalidManifest();
  const catalog = journalCatalog();
  const tables = records(snapshot.tables);
  if (!tables.length || tables.length > 32) throw invalidManifest();
  for (const table of tables) {
    const name = identifier(table.name);
    if (table.schema !== "") throw invalidManifest();
    catalog.objects.push({ schema: "public", name, kind: "table", safe: true });
    const columns = records(table.columns);
    if (!columns.length || columns.length > 64) throw invalidManifest();
    const constraint = (value: Row, type: string, keyColumns: string[], target?: Row) => ({
      schema: "public", table: name, name: pgName(identifier(value.name)), type, columns: keyColumns,
      targetSchema: target ? "public" : null, targetTable: target ? identifier(target.tableTo) : null,
      targetColumns: target ? strings(target.columnsTo) : [], onDelete: target ? target.onDelete : "", onUpdate: target ? target.onUpdate : "", valid: true, enforced: true, deferrable: false,
    });
    const index = (nameValue: string, keyColumns: unknown[], unique: boolean, predicate = false, expression = false) =>
      ({ schema: "public", table: name, name: pgName(nameValue), unique, valid: true, ready: true, predicate, expression, columns: keyColumns, method: "btree" });
    for (const column of columns) {
      const columnName = identifier(column.name);
      if (!["text", "integer", "serial", "jsonb", "numeric", "boolean", "timestamp with time zone"].includes(String(column.type))) throw invalidManifest();
      let defaultSql: unknown = column.default ?? null;
      if (typeof defaultSql === "number" || typeof defaultSql === "boolean") defaultSql = String(defaultSql);
      if (column.type === "serial") {
        const sequence = pgName(`${name}_${columnName}_seq`);
        catalog.objects.push({ schema: "public", name: sequence, kind: "sequence", safe: true });
        defaultSql = `nextval('${sequence}'::regclass)`;
      }
      if (defaultSql !== null && typeof defaultSql !== "string") throw invalidManifest();
      catalog.columns.push({ schema: "public", table: name, name: columnName, type: column.type === "serial" ? "integer" : column.type, notNull: bool(column.notNull), defaultSql });
      if (bool(column.primaryKey)) {
        const key = { name: pgName(`${name}_pkey`) };
        catalog.constraints.push(constraint(key, "p", [columnName]));
        catalog.indexes.push(index(key.name, [columnName], true));
      }
    }
    for (const key of records(table.compositePrimaryKeys)) {
      const keyColumns = strings(key.columns);
      catalog.constraints.push(constraint(key, "p", keyColumns));
      catalog.indexes.push(index(identifier(key.name), keyColumns, true));
    }
    for (const key of records(table.uniqueConstraints)) {
      const keyColumns = strings(key.columns);
      catalog.constraints.push(constraint(key, "u", keyColumns));
      catalog.indexes.push(index(identifier(key.name), keyColumns, true));
    }
    for (const key of records(table.foreignKeys)) {
      if (!["cascade", "no action", "restrict", "set null", "set default"].includes(String(key.onDelete)) || key.onUpdate !== "no action") throw invalidManifest();
      catalog.constraints.push(constraint(key, "f", strings(key.columnsFrom), key));
    }
    for (const key of records(table.checkConstraints)) catalog.constraints.push(constraint(key, "c", []));
    for (const key of records(table.indexes)) {
      if (!Array.isArray(key.columns) || key.method !== "btree") throw invalidManifest();
      const parts = key.columns.map(record);
      catalog.indexes.push(index(identifier(key.name), parts.map((part) => bool(part.isExpression) ? null : identifier(part.expression)), bool(key.isUnique), typeof key.where === "string", parts.some((part) => bool(part.isExpression))));
    }
  }
  return catalog;
}
function validateManifest(input: MigrationManifest): MigrationManifest {
  const manifest = structuredClone(input);
  if (!Array.isArray(manifest.migrations) || !manifest.migrations.length || manifest.migrations.length > 100) throw invalidManifest();
  let previousTime = 0; let previousId = "00000000-0000-0000-0000-000000000000";
  for (const [index, migration] of manifest.migrations.entries()) {
    if (migration.idx !== index || !new RegExp(`^${String(index).padStart(4, "0")}_[a-z0-9_]+$`).test(migration.tag) ||
      !Number.isSafeInteger(migration.when) || migration.when <= previousTime || typeof migration.sql !== "string" || migration.sql.length > 1_000_000 ||
      !/^[a-f0-9]{64}$/.test(migration.hash) || sha256(migration.sql) !== migration.hash) throw invalidManifest();
    if (!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(String(migration.snapshot.id)) || migration.snapshot.id === previousId || migration.snapshot.prevId !== previousId) throw invalidManifest();
    migration.statements = migrationStatements(migration.sql);
    if (!migration.statements.length) throw invalidManifest();
    migration.catalog = catalogForSnapshot(migration.snapshot);
    previousTime = migration.when; previousId = String(migration.snapshot.id);
  }
  return manifest;
}
/** Local artifacts only. No environment loader, client or database IO. */
export function loadMigrationManifest(projectDir = process.cwd()): MigrationManifest {
  try {
    const folder = resolve(projectDir, "drizzle");
    const read = (path: string, maximum: number) => {
      if (statSync(path).size > maximum) throw invalidManifest();
      return readFileSync(path, "utf8");
    };
    const journal = record(JSON.parse(read(resolve(folder, "meta/_journal.json"), 256_000)));
    if (journal.version !== "7" || journal.dialect !== "postgresql" || !Array.isArray(journal.entries) || journal.entries.length > 100) throw invalidManifest();
    const migrations = journal.entries.map((raw, index): Migration => {
      const entry = record(raw);
      if (entry.idx !== index || typeof entry.tag !== "string" || !new RegExp(`^${String(index).padStart(4, "0")}_[a-z0-9_]+$`).test(entry.tag) || entry.breakpoints !== true) throw invalidManifest();
      const sql = read(resolve(folder, `${entry.tag}.sql`), 1_000_000);
      return { idx: index, tag: entry.tag, when: Number(entry.when), hash: sha256(sql), sql, statements: [], snapshot: record(JSON.parse(read(resolve(folder, "meta", `${String(index).padStart(4, "0")}_snapshot.json`), 2_000_000))), catalog: journalCatalog() };
    });
    const manifest = validateManifest({ migrations });
    const installed = readMigrationFiles({ migrationsFolder: folder });
    if (installed.length !== migrations.length || installed.some((migration, index) => migration.hash !== manifest.migrations[index].hash || migration.folderMillis !== manifest.migrations[index].when)) throw invalidManifest();
    return manifest;
  } catch { throw invalidManifest(); }
}

// Fixed, bounded structural inventory. CHECK bodies and expression-index meaning
// are not re-parsed here: constraints' actual behavior is an S11 acceptance gate.
const catalogQueries = {
  objects: `/* catalog:objects */ SELECT * FROM (
    SELECT n.nspname AS schema, c.relname AS name, CASE c.relkind WHEN 'r' THEN 'table' WHEN 'S' THEN 'sequence' ELSE 'unsupported' END AS kind,
      (c.relkind IN ('r','S') AND c.relpersistence = 'p' AND NOT c.relrowsecurity AND NOT c.relforcerowsecurity
        AND NOT EXISTS (SELECT 1 FROM pg_trigger t WHERE t.tgrelid=c.oid AND NOT t.tgisinternal)
        AND NOT EXISTS (SELECT 1 FROM pg_policy p WHERE p.polrelid=c.oid)) AS safe
    FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname IN ('public','drizzle') AND c.relkind NOT IN ('i','I','t')
    UNION ALL SELECT n.nspname, p.proname, 'routine', false FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname IN ('public','drizzle')
    UNION ALL SELECT n.nspname, t.typname, 'type', false FROM pg_type t JOIN pg_namespace n ON n.oid=t.typnamespace WHERE n.nspname IN ('public','drizzle') AND t.typtype IN ('e','d')
  ) inventory LIMIT 2001`,
  columns: `/* catalog:columns */ SELECT n.nspname AS schema, c.relname AS table, a.attname AS name, format_type(a.atttypid,a.atttypmod) AS type,
    a.attnotnull AS "notNull", pg_get_expr(d.adbin,d.adrelid) AS "defaultSql"
    FROM pg_attribute a JOIN pg_class c ON c.oid=a.attrelid JOIN pg_namespace n ON n.oid=c.relnamespace LEFT JOIN pg_attrdef d ON d.adrelid=c.oid AND d.adnum=a.attnum
    WHERE n.nspname IN ('public','drizzle') AND c.relkind IN ('r','p') AND a.attnum>0 AND NOT a.attisdropped LIMIT 2001`,
  constraints: `/* catalog:constraints */ SELECT n.nspname AS schema, t.relname AS table, c.conname AS name, c.contype::text AS type,
    CASE WHEN c.contype='c' THEN ARRAY[]::text[] ELSE ARRAY(SELECT a.attname::text FROM unnest(c.conkey) WITH ORDINALITY k(num,pos) JOIN pg_attribute a ON a.attrelid=t.oid AND a.attnum=k.num ORDER BY k.pos) END AS columns,
    rn.nspname AS "targetSchema", rt.relname AS "targetTable",
    ARRAY(SELECT a.attname::text FROM unnest(c.confkey) WITH ORDINALITY k(num,pos) JOIN pg_attribute a ON a.attrelid=rt.oid AND a.attnum=k.num ORDER BY k.pos) AS "targetColumns",
    CASE WHEN c.contype<>'f' THEN '' ELSE CASE c.confdeltype WHEN 'a' THEN 'no action' WHEN 'r' THEN 'restrict' WHEN 'c' THEN 'cascade' WHEN 'n' THEN 'set null' ELSE 'set default' END END AS "onDelete",
    CASE WHEN c.contype<>'f' THEN '' ELSE CASE c.confupdtype WHEN 'a' THEN 'no action' WHEN 'r' THEN 'restrict' WHEN 'c' THEN 'cascade' WHEN 'n' THEN 'set null' ELSE 'set default' END END AS "onUpdate",
    c.convalidated AS valid, COALESCE((to_jsonb(c)->>'conenforced')::boolean, true) AS enforced, c.condeferrable AS deferrable
    FROM pg_constraint c JOIN pg_class t ON t.oid=c.conrelid JOIN pg_namespace n ON n.oid=t.relnamespace LEFT JOIN pg_class rt ON rt.oid=c.confrelid LEFT JOIN pg_namespace rn ON rn.oid=rt.relnamespace
    WHERE n.nspname IN ('public','drizzle') AND c.contype <> 'n' LIMIT 2001`,
  indexes: `/* catalog:indexes */ SELECT n.nspname AS schema, t.relname AS table, c.relname AS name, i.indisunique AS unique,
    i.indisvalid AS valid, i.indisready AS ready, (i.indpred IS NOT NULL) AS predicate, (i.indexprs IS NOT NULL) AS expression,
    ARRAY(SELECT a.attname::text FROM unnest(i.indkey) WITH ORDINALITY k(num,pos) LEFT JOIN pg_attribute a ON a.attrelid=t.oid AND a.attnum=k.num ORDER BY k.pos) AS columns, am.amname AS method
    FROM pg_index i JOIN pg_class c ON c.oid=i.indexrelid JOIN pg_class t ON t.oid=i.indrelid JOIN pg_namespace n ON n.oid=t.relnamespace JOIN pg_am am ON am.oid=c.relam
    WHERE n.nspname IN ('public','drizzle') LIMIT 2001`,
};
function canonical(value: Catalog): string {
  return JSON.stringify(Object.fromEntries(Object.entries(value).map(([section, rows]) => [section, rows.map((row: Row) => JSON.stringify(Object.fromEntries(Object.entries(row).sort(([a], [b]) => a.localeCompare(b))))).sort()])));
}
function assertCatalog(actual: Catalog, expected: Catalog) {
  if (canonical(actual) !== canonical(expected)) throw new Error("Unexpected structural catalog");
}
function assertPrefix(rows: Row[], manifest: MigrationManifest) {
  if (!rows.length || rows.length > manifest.migrations.length) throw new Error("Unexpected journal length");
  let lastId = 0;
  for (const [index, row] of rows.entries()) {
    const migration = manifest.migrations[index];
    if (!Number.isSafeInteger(row.id) || Number(row.id) <= lastId || row.hash !== migration.hash || String(row.created_at) !== String(migration.when)) throw new Error("Unexpected journal prefix");
    lastId = Number(row.id);
  }
}
/** Dedicated CLI client only. One outer transaction owns all pending migrations. */
export async function applyMigrationManifest(input: MigrationManifest, createClient: () => MigrationClient, target: { database: string; role: string }): Promise<{ applied: number; total: number }> {
  let manifest: MigrationManifest;
  try { manifest = validateManifest(input); identifier(target.database); identifier(target.role); } catch { throw invalidManifest(); }
  let client: MigrationClient | undefined; let began = false; let committing = false; let committed = false; let failedConnection = false;
  let failure: MigrationRunError | undefined; let applied = 0;
  try {
    const dedicatedClient = createClient();
    client = dedicatedClient;
    dedicatedClient.onError(() => { failedConnection = true; });
    await dedicatedClient.connect();
    const query = async (sql: string, values?: unknown[]) => {
      if (failedConnection) throw new Error("Client failure");
      const result = await dedicatedClient.query(sql, values);
      if (failedConnection) throw new Error("Client failure");
      return result.rows;
    };
    const catalog = async (): Promise<Catalog> => {
      const result = {} as Catalog;
      for (const section of ["objects", "columns", "constraints", "indexes"] as const) {
        const rows = await query(catalogQueries[section]);
        if (!Array.isArray(rows) || rows.length > 2000) throw new Error("Oversized catalog");
        result[section] = rows.map((row) => {
          const copy = { ...record(row) };
          if (typeof copy.defaultSql === "string") copy.defaultSql = copy.defaultSql.replace(/'(?:public|drizzle)\./g, "'");
          return copy;
        });
      }
      return result;
    };
    await query("BEGIN ISOLATION LEVEL READ COMMITTED"); began = true;
    for (const sql of ["SET LOCAL lock_timeout = '5s'", "SET LOCAL statement_timeout = '60s'", "SET LOCAL idle_in_transaction_session_timeout = '60s'", "SET LOCAL search_path = public"]) await query(sql);
    await query("SELECT pg_advisory_xact_lock($1, $2)", [0x44565354, 1]);
    const identity = await query("/* identity */ SELECT current_database() AS database, current_user AS role");
    if (identity.length !== 1 || identity[0].database !== target.database || identity[0].role !== target.role) throw new Error("Unexpected database identity");
    const before = await catalog();
    const hasJournal = before.objects.some((row) => row.schema === "drizzle" && row.name === "__drizzle_migrations" && row.kind === "table");
    let prefixLength = 0;
    const journalQuery = 'SELECT "id", "hash", "created_at" FROM "drizzle"."__drizzle_migrations" ORDER BY "id" LIMIT 101';
    if (hasJournal) {
      const owned = Object.fromEntries(Object.entries(before).map(([section, rows]) => [section, rows.filter((row: Row) => row.schema === "drizzle")])) as Catalog;
      assertCatalog(owned, journalCatalog());
      const rows = await query(journalQuery); assertPrefix(rows, manifest); prefixLength = rows.length;
      assertCatalog(before, manifest.migrations[prefixLength - 1].catalog);
    } else {
      assertCatalog(before, { objects: [], columns: [], constraints: [], indexes: [] });
      await query('CREATE SCHEMA IF NOT EXISTS "drizzle"');
      await query('CREATE TABLE "drizzle"."__drizzle_migrations" ("id" serial PRIMARY KEY, "hash" text NOT NULL, "created_at" bigint)');
    }
    for (const migration of manifest.migrations.slice(prefixLength)) {
      for (const statement of migration.statements) await query(statement);
      await query('INSERT INTO "drizzle"."__drizzle_migrations" ("hash", "created_at") VALUES ($1, $2)', [migration.hash, migration.when]);
      applied++;
    }
    const finalMigration = manifest.migrations[manifest.migrations.length - 1];
    assertCatalog(await catalog(), finalMigration.catalog);
    const finalJournal = await query(journalQuery); assertPrefix(finalJournal, manifest);
    if (finalJournal.length !== manifest.migrations.length) throw new Error("Incomplete migration journal");
    committing = true; await query("COMMIT"); committed = true;
  } catch {
    if (committing) failure = new MigrationRunError("unknown", "Migration outcome is unknown; verify journal and schema before retrying.");
    else if (began && client) {
      try { await client.query("ROLLBACK"); failure = new MigrationRunError("rolled-back", "Migration failed; transaction rollback was acknowledged."); }
      catch { failure = new MigrationRunError("unknown", "Migration recovery is unknown; verify journal and schema before retrying."); }
    } else failure = new MigrationRunError("not-applied", "Migration failed before any migration statements were applied.");
  } finally {
    if (client) {
      try { await client.end(); }
      catch { failure ??= new MigrationRunError(committed ? "committed" : "unknown", committed ? "Migration commit was acknowledged, but client cleanup failed." : "Migration client cleanup failed; verify state before retrying."); }
    }
  }
  if (failure) throw failure;
  return { applied, total: manifest.migrations.length };
}
