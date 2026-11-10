import { describe, expect, it } from "vitest";
import { parseBuilderState, serializeBuilderState, restoreBuilderState } from "@/lib/builder-url";
import type { StackTechnology } from "@/types/domain";

describe("builder URL state", () => {
  it("round-trips selected technologies in a stable order", () => {
    const state = {
      frontend: "nextjs",
      database: "postgresql",
      orm: "drizzle",
      deployment: "vercel",
    };
    const query = serializeBuilderState(state);
    expect(query).toBe("frontend=nextjs&database=postgresql&orm=drizzle&deployment=vercel");
    expect(parseBuilderState(new URLSearchParams(query))).toEqual(state);
  });

  it("ignores unknown roles and unsafe values", () => {
    const state = parseBuilderState(
      new URLSearchParams("frontend=nextjs&unknown=value&database=%3Cscript%3E"),
    );
    expect(state).toEqual({ frontend: "nextjs" });
  });
});

const roleCatalog: StackTechnology[] = [
  { slug: "nextjs", category: "fullstack", eligibleRoles: ["frontend"], covers: ["backend"] },
  { slug: "postgresql", category: "database", eligibleRoles: ["database"] },
  { slug: "vercel", category: "hosting", eligibleRoles: ["deployment"] },
];

describe("strict Builder URL boundary", () => {
  it("normalizes legacy fullstack/hosting keys into the stable eight-role contract", () => {
    expect(restoreBuilderState("fullstack=nextjs&hosting=vercel", roleCatalog)).toEqual({ state: { frontend: "nextjs", deployment: "vercel" }, issues: [] });
  });

  it("keeps valid fields and reports unknown, unsafe, or ineligible input for recovery", () => {
    const result = restoreBuilderState("frontend=nextjs&database=nextjs&ui=missing&unknown=value&deployment=%3Cscript%3E", roleCatalog);
    expect(result.state).toEqual({ frontend: "nextjs" });
    expect(result.issues).toHaveLength(4);
    expect(result.issues.map((issue) => issue.code)).toEqual(expect.arrayContaining(["invalid-slug", "ineligible-role", "unknown-technology", "unknown-role"]));
  });

  it.each(["frontend=nextjs&frontend=nextjs", "frontend=nextjs&fullstack=nextjs"])("rejects ambiguous duplicate binding: %s", (query) => {
    expect(restoreBuilderState(query, roleCatalog).state).toEqual({});
    expect(restoreBuilderState(query, roleCatalog).issues[0].code).toBe("duplicate-role");
  });

  it.each([`frontend=${"a".repeat(2050)}`, Array.from({ length: 33 }, () => "frontend=nextjs").join("&")])("bounds oversized input before processing selections", (query) => {
    expect(restoreBuilderState(query, roleCatalog)).toEqual({ state: {}, issues: [{ code: "oversized-query", message: "Stack URL is too large; start with an empty stack." }] });
  });

  it("does not treat prototype names or empty slugs as known roles/tools", () => {
    const result = restoreBuilderState("__proto__=nextjs&constructor=nextjs&frontend=&database=--", roleCatalog);
    expect(result.state).toEqual({});
    expect(result.issues).toHaveLength(4);
  });
  it("returns explicit recovery for the reviewer's redundant full-stack URL", () => {
    const profiles: StackTechnology[] = [{ slug: "nextjs", category: "fullstack", eligibleRoles: ["frontend", "backend"], covers: ["backend"] }];
    const restored = restoreBuilderState("frontend=nextjs&backend=nextjs", profiles);
    expect(restored.state).toEqual({ frontend: "nextjs" });
    expect(restored.issues[0].code).toBe("redundant-coverage");
  });
});
