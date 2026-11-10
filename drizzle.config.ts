import { defineConfig } from "drizzle-kit";
import { loadDatabaseEnvironment, validateDevelopmentDatabaseUrl } from "./src/db/environment";

loadDatabaseEnvironment();
const databaseUrl = process.env.DATABASE_URL ? validateDevelopmentDatabaseUrl(process.env.DATABASE_URL) : undefined;

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  ...(databaseUrl ? { dbCredentials: { url: databaseUrl } } : {}),
  strict: true,
});
