import type { Config } from "drizzle-kit";

// Trusted local schema generation only; no environment loader or credentials.
export default {
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  strict: true,
} satisfies Config;
