import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { loadDatabaseEnvironment, validateDevelopmentDatabaseUrl } from "./environment";

export function getDatabase() {
  loadDatabaseEnvironment();
  return drizzle(neon(validateDevelopmentDatabaseUrl(process.env.DATABASE_URL)));
}

export function hasDatabase() {
  loadDatabaseEnvironment();
  return Boolean(process.env.DATABASE_URL);
}
