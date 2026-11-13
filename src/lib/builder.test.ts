import { describe, expect, it } from "vitest";
import { compatibilityNotes } from "@/data/compatibility";
import { builderHref, builderHrefForTools, builderSlots, checkStack, findCompatibility, optionsForSlot, parseBuilder } from "@/lib/builder";
import { getTechnology } from "@/lib/technologies";

describe("compatibility data", () => {
  it("only mentions real tools, never a pair twice, and always gives a reason", () => {
    const keys = new Set<string>();
    for (const note of compatibilityNotes) {
      expect(getTechnology(note.a), note.a).toBeDefined();
      expect(getTechnology(note.b), note.b).toBeDefined();
      expect(note.a).not.toBe(note.b);
      const key = [note.a, note.b].sort().join("+");
      expect(keys.has(key), key).toBe(false);
      keys.add(key);
      expect(note.note.length).toBeGreaterThan(15);
    }
  });

  it("finds a note in either order", () => {
    expect(findCompatibility("postgresql", "drizzle")?.status).toBe("works");
    expect(findCompatibility("drizzle", "postgresql")?.status).toBe("works");
    expect(findCompatibility("vue", "astro")).toBeUndefined();
  });
});

describe("parseBuilder", () => {
  it("accepts tools in their own slot and clears the rest with a notice", () => {
    const { selection, notices } = parseBuilder({ frontend: "react", backend: "postgresql", database: "postgresql", ui: "nope" });
    expect(selection.frontend?.slug).toBe("react");
    expect(selection.database?.slug).toBe("postgresql");
    expect(selection.backend).toBeUndefined();
    expect(notices).toHaveLength(2);
  });

  it("lets a full-stack framework fill Browser UI and Server", () => {
    expect(optionsForSlot("frontend").map((t) => t.slug)).toContain("nextjs");
    expect(optionsForSlot("backend").map((t) => t.slug)).toContain("nextjs");
    expect(optionsForSlot("orm").map((t) => t.slug)).not.toContain("postgresql");
  });

  it("builds a share link in slot order without empty slots", () => {
    expect(builderHref({ database: "postgresql", frontend: "nextjs" })).toBe("/builder?frontend=nextjs&database=postgresql");
    expect(builderHref({})).toBe("/builder");
    expect(builderSlots).toHaveLength(6);
  });
});

describe("checkStack", () => {
  it("lists conflicts first and reports pairs without data as unknown instead of fine", () => {
    const { selection } = parseBuilder({ frontend: "vue", ui: "shadcn", database: "postgresql", orm: "drizzle" });
    const result = checkStack(selection);
    expect(result.known[0]).toMatchObject({ status: "conflict" });
    expect(result.known.map((p) => `${p.left.slug}+${p.right.slug}`)).toContain("postgresql+drizzle");
    // vue+postgresql and vue+drizzle are not directly connected parts; shadcn+postgresql neither.
    expect(result.unknown).toEqual([]);
    const withServer = checkStack(parseBuilder({ frontend: "vue", backend: "gin", database: "mongodb", ui: "bootstrap" }).selection);
    expect(withServer.unknown.map(([a, b]) => `${a.slug}+${b.slug}`)).toEqual(["vue+gin", "gin+mongodb"]);
  });

  it("does not compare a full-stack framework with itself and gives practical tips", () => {
    const { selection } = parseBuilder({ frontend: "nextjs", backend: "nextjs", orm: "prisma" });
    const result = checkStack(selection);
    expect(result.tools.map((t) => t.slug)).toEqual(["nextjs", "prisma"]);
    expect(result.tips).toContain("A data access library needs a database to connect to.");
    const solo = checkStack(parseBuilder({ frontend: "nuxt" }).selection);
    expect(solo.tips[0]).toMatch(/separate server is optional/);
    expect(solo.known).toEqual([]);
    expect(solo.unknown).toEqual([]);
  });
});

describe("builderHrefForTools", () => {
  it("maps a starter stack's tools to slots and skips languages", () => {
    expect(builderHrefForTools(["typescript", "nextjs", "drizzle", "postgresql", "vercel"])).toBe("/builder?frontend=nextjs&database=postgresql&orm=drizzle&hosting=vercel");
    expect(builderHrefForTools(["react", "python", "fastapi"])).toBe("/builder?frontend=react&backend=fastapi");
  });
});
