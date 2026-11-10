import { count } from "drizzle-orm";
import { getDatabase } from "@/db/client";
import { learningPathsTable, stacks, technologiesTable } from "@/db/schema";

async function main() {
  const db = getDatabase();
  const [[technologyCount], [stackCount], [pathCount]] = await Promise.all([
    db.select({ count: count() }).from(technologiesTable), db.select({ count: count() }).from(stacks), db.select({ count: count() }).from(learningPathsTable),
  ]);
  console.log({ technologies: technologyCount.count, stacks: stackCount.count, learningPaths: pathCount.count });
  if (technologyCount.count < 60 || stackCount.count < 12 || pathCount.count < 8) process.exitCode = 1;
}

main().catch(() => {
  console.error("Database content check failed. Check local environment, confirmed target and schema; connection details are suppressed.");
  process.exitCode = 1;
});
