import { describe, expect, it } from "vitest";
import { importStackSelections, getStackCoverage } from "./stack-roles";
import { parseBuilderState, serializeBuilderState } from "./builder-url";
import type { StackTechnology } from "@/types/domain";

// Architecture fixtures from the approved plan, not published catalog evidence.
const roleCatalog: StackTechnology[] = [
  { slug: "typescript", category: "language", eligibleRoles: ["language"] },
  { slug: "javascript", category: "language", eligibleRoles: ["language"] },
  { slug: "python", category: "language", eligibleRoles: ["language"] },
  { slug: "nextjs", category: "fullstack", eligibleRoles: ["frontend"], covers: ["backend"], languageSlugs: ["javascript", "typescript"] },
  { slug: "react", category: "frontend", eligibleRoles: ["frontend"], languageSlugs: ["javascript", "typescript"] },
  { slug: "fastapi", category: "backend", eligibleRoles: ["backend"], languageSlugs: ["python"] },
  { slug: "postgresql", category: "database", eligibleRoles: ["database"] },
  { slug: "drizzle", category: "orm", eligibleRoles: ["orm"] },
  { slug: "sqlalchemy", category: "orm", eligibleRoles: ["orm"] },
  { slug: "vercel", category: "hosting", eligibleRoles: ["deployment"] },
  { slug: "aws", category: "cloud", eligibleRoles: [] },
  { slug: "cloud-service-fixture", category: "cloud", eligibleRoles: ["deployment"] },
];

describe("canonical stack roles", () => {
  it.each([
    {
      name: "Next.js full-stack",
      rows: [["Language", "typescript"], ["Framework", "nextjs"], ["Database", "postgresql"], ["ORM", "drizzle"], ["hosting", "vercel"]],
      expected: { language: "typescript", frontend: "nextjs", database: "postgresql", orm: "drizzle", deployment: "vercel" },
    },
    {
      name: "React + FastAPI",
      rows: [["language", "python"], ["Frontend", "react"], ["Backend", "fastapi"], ["database", "postgresql"], ["orm", "sqlalchemy"]],
      expected: { language: "python", frontend: "react", backend: "fastapi", database: "postgresql", orm: "sqlalchemy" },
    },
    {
      name: "Python API",
      rows: [["language", "python"], ["backend", "fastapi"], ["database", "postgresql"], ["orm", "sqlalchemy"]],
      expected: { language: "python", backend: "fastapi", database: "postgresql", orm: "sqlalchemy" },
    },
  ])("imports $name without losing roles through Builder URL restore", ({ rows, expected }) => {
    const imported = importStackSelections(rows.map(([role, technologySlug]) => ({ role, technologySlug })), roleCatalog);
    expect(imported.issues).toEqual([]);
    expect(imported.state).toEqual(expected);
    expect(parseBuilderState(new URLSearchParams(serializeBuilderState(imported.state)))).toEqual(expected);
  });

  it("reports duplicate roles and unknown or ineligible tools instead of silently overwriting them", () => {
    const result = importStackSelections([
      { role: "frontend", technologySlug: "react" },
      { role: "fullstack", technologySlug: "nextjs" },
      { role: "deployment", technologySlug: "missing" },
      { role: "database", technologySlug: "react" },
    ], roleCatalog);
    expect(result.state).toEqual({});
    expect(result.issues.map((issue) => issue.code)).toEqual(["duplicate-role", "unknown-technology", "ineligible-role"]);
  });

  it("requires explicit deployment eligibility for a Cloud selection", () => {
    expect(importStackSelections([{ role: "Cloud", technologySlug: "aws" }], roleCatalog).issues[0].code).toBe("ineligible-role");
    expect(importStackSelections([{ role: "Cloud", technologySlug: "cloud-service-fixture" }], roleCatalog).state).toEqual({ deployment: "cloud-service-fixture" });
  });

  it("stores a full-stack framework once and reports integrated vs external backend coverage", () => {
    expect(getStackCoverage({ frontend: "nextjs" }, roleCatalog)).toEqual({ selected: ["frontend"], implicit: ["backend"], architecture: "integrated" });
    expect(getStackCoverage({ frontend: "nextjs", backend: "fastapi" }, roleCatalog)).toEqual({ selected: ["frontend", "backend"], implicit: [], architecture: "separate-backend" });
    expect(getStackCoverage({ backend: "fastapi" }, roleCatalog)).toEqual({ selected: ["backend"], implicit: [], architecture: "api" });
  });
  it.each([
    [{ role: "frontend", technologySlug: "nextjs" }, { role: "backend", technologySlug: "nextjs" }],
    [{ role: "backend", technologySlug: "nextjs" }, { role: "frontend", technologySlug: "nextjs" }],
  ])("normalizes redundant same-framework bindings without inventing separate services", (...rows) => {
    const profiles: StackTechnology[] = [{ slug: "nextjs", category: "fullstack", eligibleRoles: ["frontend", "backend"], covers: ["backend"] }];
    const imported = importStackSelections(rows, profiles);
    expect(imported.state).toEqual({ frontend: "nextjs" });
    expect(imported.issues.map((issue) => issue.code)).toEqual(["redundant-coverage"]);
    expect(getStackCoverage({ frontend: "nextjs", backend: "nextjs" }, profiles)).toEqual({ selected: ["frontend"], implicit: ["backend"], architecture: "integrated" });
  });
});
