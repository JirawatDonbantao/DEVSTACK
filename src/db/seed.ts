// Keep the legacy writer closed until reviewed content can be written atomically.
console.error("Database seed is disabled until the reviewed-content atomic writer is ready in S09. No connection was attempted.");
process.exitCode = 1;
