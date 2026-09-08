import { migrate } from "drizzle-orm/neon-http/migrator";
import { getDatabase } from "@/db/client";

await migrate(getDatabase(), { migrationsFolder: "drizzle" });
console.log("Database migrations completed.");
