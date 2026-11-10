import type { MigrationClient } from "./migration-runner";

async function main() {
  const args = process.argv.slice(2);
  if (args.length > 1 || (args.length === 1 && args[0] !== "--plan" && args[0] !== "--apply")) {
    console.error("Invalid migration arguments. Use no flags or --plan for a local plan; --apply requires the reviewed database gate.");
    process.exitCode = 1;
    return;
  }
  // Do not import environment or driver code on the default/plan path.
  const { loadMigrationManifest, applyMigrationManifest } = await import("./migration-runner");
  const manifest = loadMigrationManifest();
  if (args[0] !== "--apply") {
    console.log(JSON.stringify({ mode: "local-plan", migrations: manifest.migrations.map(({ idx, tag, hash, statements }) => ({ idx, tag, hash, statements: statements.length })) }));
    return;
  }
  const { loadDatabaseEnvironment, validateDevelopmentDatabaseUrl, developmentDatabaseTarget } = await import("./environment");
  loadDatabaseEnvironment();
  const connectionString = validateDevelopmentDatabaseUrl(process.env.DATABASE_URL);
  const { Client } = await import("@neondatabase/serverless");
  const result = await applyMigrationManifest(manifest, (): MigrationClient => {
    const client = new Client({ connectionString, connectionTimeoutMillis: 5000, query_timeout: 65000 });
    return {
      connect: () => client.connect(),
      query: async (sql, values) => ({ rows: (await client.query<Record<string, unknown>>(sql, values)).rows }),
      onError: (listener) => { client.on("error", listener); },
      end: () => client.end(),
    };
  }, { database: developmentDatabaseTarget.database, role: developmentDatabaseTarget.role });
  console.log(JSON.stringify({ status: "committed", ...result }));
}

void main().catch((error: unknown) => {
  const outcome = error && typeof error === "object" && "outcome" in error ? error.outcome : undefined;
  if (outcome === "unknown") console.error("Migration outcome is unknown. Do not retry until journal and schema are verified.");
  else if (outcome === "committed") console.error("Migration commit was acknowledged, but cleanup failed. Verify state before retrying.");
  else if (outcome === "rolled-back") console.error("Migration failed; transaction rollback was acknowledged. Review the cause before retrying.");
  else console.error("Migration admission or connection failed. Verify the local manifest and confirmed development configuration.");
  process.exitCode = 1;
});
