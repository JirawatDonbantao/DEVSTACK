import { neon } from "@neondatabase/serverless";
import { developmentDatabaseTarget, loadDatabaseEnvironment, validateDevelopmentDatabaseUrl } from "./environment";

export async function checkDevelopmentDatabase() {
  const { loadedEnvFiles } = loadDatabaseEnvironment();
  const databaseUrl = validateDevelopmentDatabaseUrl(process.env.DATABASE_URL);
  let rows: Record<string, unknown>[];
  try {
    const sql = neon(databaseUrl);
    [rows] = await sql.transaction([
      sql`SELECT 1 AS connection_test, current_database() AS database_name, current_user AS role_name`,
    ], { readOnly: true, fetchOptions: { signal: AbortSignal.timeout(10_000) } });
  } catch {
    // Driver errors can contain connection details: do not retain/print their cause.
    throw new Error("Development database readiness failed; verify credentials and connectivity.");
  }
  const row = rows[0];
  if (row?.connection_test !== 1 || row.database_name !== developmentDatabaseTarget.database || row.role_name !== developmentDatabaseTarget.role) {
    throw new Error("Development database identity did not match the confirmed context.");
  }
  return { status: "connected" as const, ...developmentDatabaseTarget, loadedEnvFiles, readOnly: true };
}
