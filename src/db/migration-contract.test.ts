// @vitest-environment node
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { runInNewContext } from "node:vm";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import { is, SQL } from "drizzle-orm";
import { getTableConfig, PgDialect } from "drizzle-orm/pg-core";
import * as schema from "./schema";

const root = resolve(import.meta.dirname, "../..");
const read = (path: string) => readFileSync(resolve(root, path), "utf8");
const hash = (path: string) => createHash("sha256").update(readFileSync(resolve(root, path))).digest("hex");
const migration = "drizzle/0001_reviewed_content_v1.sql";
const dialect = new PgDialect();
const parents = ["technologies", "stack_templates", "comparison_presets", "learning_paths"];
const entry0 = { idx: 0, version: "7", when: 1786198486465, tag: "0000_magical_thunderbolt_ross", breakpoints: true };
type Journal = { version: string; dialect: string; entries: (typeof entry0)[] };
type SnapshotTable = {
  name: string; schema: string;
  columns: Record<string, { name: string; type: string; primaryKey: boolean; notNull: boolean; default?: unknown }>;
  checkConstraints: Record<string, { name: string; value: string }>;
  foreignKeys: Record<string, { name: string; tableFrom: string; tableTo: string; columnsFrom: string[]; columnsTo: string[]; onDelete: string; onUpdate: string }>;
  uniqueConstraints: Record<string, { name: string; columns: string[]; nullsNotDistinct: boolean }>;
  compositePrimaryKeys: Record<string, { name: string; columns: string[] }>;
  indexes: Record<string, { name: string; isUnique: boolean; where?: string; columns: { expression: string; isExpression: boolean }[] }>;
};
type Snapshot = { id: string; prevId: string; version: string; dialect: string; tables: Record<string, SnapshotTable> };
const snapshot = () => JSON.parse(read("drizzle/meta/0001_snapshot.json")) as Snapshot;
const statements = (body: string) => body.split("--> statement-breakpoint").map((chunk) => chunk.replace(/--[^\n]*/g, "").trim()).filter(Boolean);
const normalized = (body: string) => statements(body).join(" ").replace(/\s+/g, " ");

// A bounded static contract for this trusted artifact, not a general SQL parser.
function assertLegacyTransition(body: string) {
  const sql = normalized(body);
  const archive = sql.indexOf('UPDATE "technologies" SET "legacy_popularity" = "popularity" WHERE "content_version" = 0;');
  const nullable = sql.indexOf('ALTER TABLE "technologies" ALTER COLUMN "popularity" DROP NOT NULL;');
  const clear = sql.indexOf('UPDATE "technologies" SET "popularity" = NULL WHERE "content_version" = 0;');
  const numeric = sql.indexOf('ALTER TABLE "technologies" ALTER COLUMN "popularity" SET DATA TYPE numeric;');
  assert(archive >= 0 && archive < nullable && nullable < clear && clear < numeric, "Archive before nullable/clear/type transition");
  const archiveColumn = sql.indexOf('ADD COLUMN "legacy_popularity" integer');
  assert(archiveColumn >= 0 && archiveColumn < archive, "Archive column must exist");
  const removeDefault = sql.indexOf('ALTER COLUMN "popularity" DROP DEFAULT');
  assert(removeDefault >= 0 && removeDefault < clear, "No old ordinal default");
  const guards = sql.search(/ADD CONSTRAINT .*?(?: CHECK | FOREIGN KEY )/);
  assert(guards >= 0, "Reviewed constraints must be present");
  for (const table of parents) {
    const unpublish = sql.indexOf(`UPDATE "${table}" SET "published" = false WHERE "content_version" = 0;`);
    assert(unpublish >= 0 && unpublish < guards, "Quarantine before new guards");
  }
  assert(!/\b(?:DELETE FROM|TRUNCATE|DROP (?:TABLE|COLUMN|SCHEMA)|RENAME COLUMN|RESTART|setval\s*\(|nextval\s*\(|INSERT INTO)\b/i.test(sql), "No row/identity reset or invented payload");
  const updates = statements(body).filter((statement) => /^UPDATE /i.test(statement));
  assert.equal(updates.length, 6, "Only archive, clear and four unpublication updates");
  for (const statement of updates) assert(/WHERE "content_version" = 0;$/.test(statement), "Backfills only target legacy rows");
}

function assertVersionFkOrder(body: string, current: Snapshot, previous: Snapshot) {
  const chunks = statements(body);
  for (const table of Object.values(current.tables)) {
    for (const key of Object.values(table.foreignKeys)) {
      if (key.columnsTo.length !== 2) continue;
      const target = current.tables[`public.${key.tableTo}`];
      const unique = Object.values(target.uniqueConstraints).find((candidate) => candidate.columns.join() === key.columnsTo.join());
      assert(unique, "Missing referenced composite unique");
      const uniqueIndex = chunks.findIndex((chunk) => chunk.includes(`ADD CONSTRAINT "${unique.name}" UNIQUE`));
      const fkIndex = chunks.findIndex((chunk) => chunk.includes(`ADD CONSTRAINT "${key.name}" FOREIGN KEY`));
      assert(uniqueIndex >= 0 && fkIndex > uniqueIndex, "Referenced unique must exist before FK");
      for (const [owner, columns] of [[key.tableFrom, key.columnsFrom], [key.tableTo, key.columnsTo]] as const) {
        for (const column of columns) {
          if (previous.tables[`public.${owner}`]?.columns[column]) continue;
          const addedIndex = chunks.findIndex((chunk) => chunk.startsWith(`ALTER TABLE "${owner}" ADD COLUMN "${column}" `));
          assert(addedIndex >= 0 && addedIndex < fkIndex, "New endpoint columns must exist before FK");
        }
      }
    }
  }
}

describe("offline forward migration artifact contract (no SQL execution)", () => {
  it("keeps the offline config pure and independent of environment/client/driver imports", () => {
    const source = read("drizzle.offline.config.ts");
    const ast = ts.createSourceFile("drizzle.offline.config.ts", source, ts.ScriptTarget.Latest, true);
    const imports = ast.statements.filter(ts.isImportDeclaration);
    expect(imports.every((item) => item.importClause?.isTypeOnly)).toBe(true);
    const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
    const commandModule = { exports: {} as { default?: unknown } };
    const forbidden = () => { throw new Error("IO or environment access forbidden"); };
    const environment = new Proxy({}, { get: forbidden, ownKeys: forbidden });
    runInNewContext(compiled, { module: commandModule, exports: commandModule.exports, require: forbidden, process: { env: environment }, fetch: forbidden, WebSocket: forbidden, console: { log: forbidden } }, { timeout: 1000 });
    expect(JSON.parse(JSON.stringify(commandModule.exports.default))).toEqual({ schema: "./src/db/schema.ts", out: "./drizzle", dialect: "postgresql", strict: true });
  });

  it("preserves 0000 byte hashes and appends exactly one journal entry", () => {
    expect(hash("drizzle/0000_magical_thunderbolt_ross.sql")).toBe("01fb865977f5277634dc8b447e6e224590cfcbe1da9d5ca3b63d8185815fdd99");
    expect(hash("drizzle/meta/0000_snapshot.json")).toBe("36cc190eb35e1f810da04e22ff5a9f5208de12ad11533046025f68ef7c5ae7ea");
    const journal = JSON.parse(read("drizzle/meta/_journal.json")) as Journal;
    expect(journal).toMatchObject({ version: "7", dialect: "postgresql" });
    expect(journal.entries).toHaveLength(2);
    expect(journal.entries[0]).toEqual(entry0);
    expect(journal.entries[1]).toMatchObject({ idx: 1, version: "7", tag: "0001_reviewed_content_v1", breakpoints: true });
    expect(journal.entries[1].when).toBeGreaterThan(entry0.when);
    expect(readdirSync(resolve(root, "drizzle")).filter((name) => name.endsWith(".sql")).sort()).toEqual(["0000_magical_thunderbolt_ross.sql", "0001_reviewed_content_v1.sql"]);
    const previous = JSON.parse(read("drizzle/meta/0000_snapshot.json")) as Snapshot;
    const current = snapshot();
    expect(current).toMatchObject({ prevId: previous.id, version: "7", dialect: "postgresql" });
    expect(current.id).not.toBe(previous.id);
  });

  it("matches snapshot columns, defaults, CHECKs, PKs, FKs and unique constraints to the accepted schema", () => {
    const stored = snapshot();
    expect(Object.keys(stored.tables).sort()).toEqual(Object.values(schema).map((table) => `public.${getTableConfig(table).name}`).sort());
    for (const table of Object.values(schema)) {
      const config = getTableConfig(table);
      const actual = stored.tables[`public.${config.name}`];
      expect(Object.keys(actual.columns).sort()).toEqual(config.columns.map((column) => column.name).sort());
      for (const column of config.columns) {
        const target = actual.columns[column.name];
        expect(target).toMatchObject({ name: column.name, type: column.getSQLType(), primaryKey: column.primary, notNull: column.notNull });
        expect(target.default).toEqual(is(column.default, SQL) ? dialect.sqlToQuery(column.default).sql : column.default);
      }
      expect(actual.checkConstraints).toEqual(Object.fromEntries(config.checks.map((check) => [check.name, { name: check.name, value: dialect.sqlToQuery(check.value).sql }])));
      expect(actual.foreignKeys).toEqual(Object.fromEntries(config.foreignKeys.map((key) => {
        const reference = key.reference();
        const name = key.getName();
        return [name, { name, tableFrom: config.name, tableTo: getTableConfig(reference.foreignTable).name, columnsFrom: reference.columns.map((column) => column.name), columnsTo: reference.foreignColumns.map((column) => column.name), onDelete: key.onDelete, onUpdate: key.onUpdate }];
      })));
      expect(actual.compositePrimaryKeys).toEqual(Object.fromEntries(config.primaryKeys.map((key) => [key.getName(), { name: key.getName(), columns: key.columns.map((column) => column.name) }])));
      expect(actual.uniqueConstraints).toEqual(Object.fromEntries(config.uniqueConstraints.map((key) => [key.name, { name: key.name, columns: key.columns.map((column) => column.name), nullsNotDistinct: key.nullsNotDistinct }])));
      expect(Object.keys(actual.indexes).sort()).toEqual(config.indexes.map((index) => index.config.name).sort());
      for (const { config: index } of config.indexes) {
        assert(index.name);
        expect(actual.indexes[index.name]).toMatchObject({
          name: index.name, isUnique: index.unique,
          // Kit serializes index expressions without the owning table qualifier.
          columns: index.columns.map((column) => is(column, SQL) ? { expression: dialect.sqlToQuery(column).sql.replaceAll(`"${config.name}".`, ""), isExpression: true } : { expression: "name" in column ? column.name : undefined, isExpression: false }),
        });
        expect(actual.indexes[index.name].where).toBe(index.where && dialect.sqlToQuery(index.where).sql);
      }
    }
  });

  it("archives and quarantines before constraints without rewriting legacy rows/IDs", () => {
    assertLegacyTransition(read(migration));
  });

  it("replaces only existing FK names and emits every accepted constraint after quarantine", () => {
    const sql = normalized(read(migration));
    const previous = JSON.parse(read("drizzle/meta/0000_snapshot.json")) as Snapshot;
    const current = snapshot();
    const expectedDrops: string[] = [];
    for (const [tableName, table] of Object.entries(previous.tables)) {
      for (const name of Object.keys(table.foreignKeys)) {
        if (current.tables[tableName].foreignKeys[name]) continue;
        const drop = `ALTER TABLE "${table.name}" DROP CONSTRAINT "${name}";`;
        expectedDrops.push(drop);
        expect(sql).toContain(drop);
      }
      for (const name of Object.keys(current.tables[tableName].foreignKeys)) {
        if (table.foreignKeys[name]) expect(sql).not.toContain(`DROP CONSTRAINT "${name}"`);
      }
    }
    expect(statements(read(migration)).filter((statement) => statement.includes(" DROP CONSTRAINT ")).sort()).toEqual(expectedDrops.sort());
    for (const table of Object.values(current.tables)) {
      for (const [name, check] of Object.entries(table.checkConstraints)) {
        expect(sql).toContain(`CONSTRAINT "${name}" CHECK (${check.value.replace(/\s+/g, " ")})`);
      }
      for (const [name, key] of Object.entries(table.foreignKeys)) {
        if (previous.tables[`public.${table.name}`]?.foreignKeys[name]) continue;
        expect(sql).toContain(`ADD CONSTRAINT "${name}" FOREIGN KEY ("${key.columnsFrom.join('","')}")`);
      }
    }
    expect(sql).not.toMatch(/\b(?:BEGIN|COMMIT|ROLLBACK|CONCURRENTLY|GRANT|REVOKE)\b/i);
  });

  it("adds all columns, relaxes only the declared legacy fields and creates referenced uniqueness before FKs", () => {
    const previous = JSON.parse(read("drizzle/meta/0000_snapshot.json")) as Snapshot;
    const current = snapshot();
    const chunks = statements(read(migration));
    const sql = normalized(read(migration));
    assertVersionFkOrder(read(migration), current, previous);
    for (const table of Object.values(current.tables)) {
      const oldTable = previous.tables[`public.${table.name}`];
      if (!oldTable) {
        expect(sql).toContain(`CREATE TABLE "${table.name}" (`);
        continue;
      }
      for (const [name, column] of Object.entries(table.columns)) {
        const old = oldTable.columns[name];
        if (!old) {
          const defaultClause = column.default === undefined ? "" : ` DEFAULT ${String(column.default)}`;
          expect(chunks).toContain(`ALTER TABLE "${table.name}" ADD COLUMN "${name}" ${column.type}${defaultClause}${column.notNull ? " NOT NULL" : ""};`);
        } else {
          if (old.notNull && !column.notNull) expect(sql).toContain(`ALTER TABLE "${table.name}" ALTER COLUMN "${name}" DROP NOT NULL;`);
          if (old.default !== undefined && column.default === undefined) expect(sql).toContain(`ALTER TABLE "${table.name}" ALTER COLUMN "${name}" DROP DEFAULT;`);
        }
      }
      for (const key of Object.values(table.foreignKeys)) {
        if (key.columnsTo.length !== 2) continue;
        const unique = Object.values(current.tables[`public.${key.tableTo}`].uniqueConstraints).find((candidate) => candidate.columns.join() === key.columnsTo.join());
        expect(unique).toBeDefined();
        const uniqueIndex = chunks.findIndex((chunk) => chunk.includes(`ADD CONSTRAINT "${unique?.name}" UNIQUE`));
        const fkIndex = chunks.findIndex((chunk) => chunk.includes(`ADD CONSTRAINT "${key.name}" FOREIGN KEY`));
        expect(uniqueIndex).toBeGreaterThanOrEqual(0);
        expect(fkIndex).toBeGreaterThan(uniqueIndex);
        expect(chunks[fkIndex]).toContain(`REFERENCES "public"."${key.tableTo}"("${key.columnsTo.join('","')}") ON DELETE ${key.onDelete} ON UPDATE ${key.onUpdate};`);
      }
    }
    const newIndexes = Object.values(current.tables).flatMap((table) => Object.keys(table.indexes).filter((name) => !previous.tables[`public.${table.name}`]?.indexes[name]));
    expect(chunks.filter((chunk) => /^CREATE (?:UNIQUE )?INDEX /.test(chunk))).toHaveLength(newIndexes.length);
    for (const name of newIndexes) expect(sql).toContain(`INDEX "${name}" ON`);
    for (const table of Object.values(current.tables)) {
      for (const index of Object.values(table.indexes)) {
        if (previous.tables[`public.${table.name}`]?.indexes[index.name]) continue;
        const expressions = index.columns.map((column) => column.isExpression ? column.expression : `"${column.expression}"`).join(",");
        expect(sql).toContain(`CREATE ${index.isUnique ? "UNIQUE " : ""}INDEX "${index.name}" ON "${table.name}" USING btree (${expressions})${index.where ? ` WHERE ${index.where}` : ""};`);
      }
    }
    expect(sql).not.toMatch(/DROP INDEX|ALTER SEQUENCE|DROP COLUMN/i);
  });

  it("rejects each of the nine FKs moved before dependencies in artifact copies", () => {
    const current = snapshot();
    const previous = JSON.parse(read("drizzle/meta/0000_snapshot.json")) as Snapshot;
    const chunks = statements(read(migration));
    const keys = Object.values(current.tables).flatMap((table) => Object.values(table.foreignKeys)).filter((key) => key.columnsTo.length === 2);
    expect(keys).toHaveLength(9);
    for (const key of keys) {
      const fk = chunks.find((chunk) => chunk.includes(`ADD CONSTRAINT "${key.name}" FOREIGN KEY`));
      assert(fk);
      const earlyFk = [fk, ...chunks.filter((chunk) => chunk !== fk)].join("\n--> statement-breakpoint\n");
      expect(() => assertVersionFkOrder(earlyFk, current, previous), key.name).toThrow("Referenced unique must exist before FK");
      const versionColumn = chunks.find((chunk) => chunk.startsWith(`ALTER TABLE "${key.tableTo}" ADD COLUMN "content_version" `));
      assert(versionColumn);
      const lateColumn = [...chunks.filter((chunk) => chunk !== versionColumn), versionColumn].join("\n--> statement-breakpoint\n");
      expect(() => assertVersionFkOrder(lateColumn, current, previous), key.name).toThrow("New endpoint columns must exist before FK");
    }
  });

  it("detects missing archive, early constraints, missing quarantine and destructive edits in copies", () => {
    const source = read(migration);
    const archive = 'UPDATE "technologies" SET "legacy_popularity" = "popularity" WHERE "content_version" = 0;';
    expect(() => assertLegacyTransition(source.replace(archive, ""))).toThrow("Archive before");
    expect(() => assertLegacyTransition(source.replace('ALTER TABLE "technologies" ADD COLUMN "legacy_popularity" integer;', ""))).toThrow("Archive column");
    expect(() => assertLegacyTransition('ALTER TABLE "technologies" ADD CONSTRAINT "early" CHECK (true);\n--> statement-breakpoint\n' + source)).toThrow("Quarantine before");
    expect(() => assertLegacyTransition(source.replace('UPDATE "stack_templates" SET "published" = false WHERE "content_version" = 0;', ""))).toThrow("Quarantine before");
    expect(() => assertLegacyTransition(source + '\n--> statement-breakpoint\nTRUNCATE "learning_path_steps";')).toThrow("No row/identity reset");
  });
});
