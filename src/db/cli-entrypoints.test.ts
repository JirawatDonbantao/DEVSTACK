// @vitest-environment node
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { transformSync } from "esbuild";

describe("installed tsx CommonJS CLI startup compatibility", () => {
  // Compile only: never import/execute migration, seed or schema-count commands.
  it.each(["migrate", "seed", "check"])("compiles %s without unsupported top-level await", (name) => {
    const source = readFileSync(`src/db/${name}.ts`, "utf8");
    expect(() => transformSync(source, { loader: "ts", format: "cjs", target: "node24" })).not.toThrow();
  });
});
