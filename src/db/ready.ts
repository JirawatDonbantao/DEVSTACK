import { checkDevelopmentDatabase } from "./readiness";

checkDevelopmentDatabase().then((report) => {
  console.log(report);
}).catch(() => {
  console.error("Development readiness failed. Check local configuration, confirmed target and connectivity; no schema changes were attempted.");
  process.exitCode = 1;
});
