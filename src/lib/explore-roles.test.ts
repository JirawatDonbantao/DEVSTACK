import { describe, expect, it } from "vitest";
import { technologies } from "@/data/catalog";
import { technologyCategories } from "@/types/domain";
import { exploreRoles, getExploreRole, rolesForCategory, technologiesInRole } from "@/lib/explore-roles";

describe("explore roles", () => {
  it("gives every catalog category at least one role, so no tool is unreachable by filter", () => {
    for (const category of technologyCategories) expect(rolesForCategory(category).length).toBeGreaterThan(0);
  });

  it("puts full-stack frameworks under both Browser UI and Server", () => {
    expect(rolesForCategory("fullstack").map((role) => role.id)).toEqual(["frontend", "backend"]);
    const slugs = (id: "frontend" | "backend") => technologiesInRole(technologies, id).map((t) => t.slug);
    expect(slugs("frontend")).toContain("nextjs");
    expect(slugs("backend")).toContain("nextjs");
    expect(slugs("frontend")).not.toContain("express");
  });

  it("uses unique ids and ignores unknown ones", () => {
    expect(new Set(exploreRoles.map((role) => role.id)).size).toBe(exploreRoles.length);
    expect(getExploreRole("nope")).toBeUndefined();
    expect(getExploreRole(null)).toBeUndefined();
  });
});
