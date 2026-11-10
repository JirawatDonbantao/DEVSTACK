import { describe, expect, it } from "vitest";
import { technologies as catalog } from "@/data/catalog";
import { sampleTechnologies } from "@/data/samples/technologies";
import { technologyDetails } from "@/data/technology-details";
import { getAlternatives, getTechnology, listTechnologies } from "@/lib/technologies";

describe("technology details data", () => {
  it("has exactly one detail entry per catalog technology", () => {
    expect(Object.keys(technologyDetails).sort()).toEqual(catalog.map((t) => t.slug).sort());
  });

  it("uses https links and no generated placeholder domains", () => {
    // nextjs.org/docs happens to be the real address, so it is the one exception to the placeholder check.
    const realSlugOrgLinks = new Set(["https://nextjs.org/docs"]);
    for (const [slug, detail] of Object.entries(technologyDetails)) {
      for (const url of [detail.website, detail.documentation]) {
        expect(new URL(url).protocol, `${slug}: ${url}`).toBe("https:");
        if (realSlugOrgLinks.has(url)) continue;
        expect(url, slug).not.toBe(`https://${slug}.org`);
        expect(url, slug).not.toBe(`https://${slug}.org/docs`);
      }
      expect(detail.goodFit.length).toBeGreaterThan(20);
      expect(detail.tradeoff.length).toBeGreaterThan(20);
    }
  });

  it("does not reuse the same note for two tools", () => {
    const notes = Object.values(technologyDetails).flatMap((d) => [d.goodFit, d.tradeoff]);
    expect(new Set(notes).size).toBe(notes.length);
  });
});

describe("public technology reader", () => {
  it("lists all 72 tools A–Z with roles and labels", () => {
    const list = listTechnologies();
    expect(list).toHaveLength(catalog.length);
    const names = list.map((t) => t.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base", numeric: true })));
    for (const t of list) expect(t.roles.length).toBeGreaterThan(0);
  });

  it("attaches reviewed details and numbered sources only to source-reviewed tools", () => {
    const reviewed = listTechnologies().filter((t) => t.reviewed);
    expect(reviewed.map((t) => t.slug).sort()).toEqual(sampleTechnologies.map((t) => t.slug).sort());
    const react = getTechnology("react")!;
    expect(react.summary).toBe("A library for composing interactive interfaces from components.");
    expect(react.reviewed!.facts[0].sourceNumbers).toEqual([1, 2]);
    expect(react.reviewed!.sources[0].url).toMatch(/^https:\/\/react\.dev\//);
    expect(react.reviewed!.ratings).toHaveLength(8);
    expect(getTechnology("vue")!.reviewed).toBeNull();
  });

  it("capitalises catalog summaries and avoids the placeholder 'Multiple' language", () => {
    expect(getTechnology("vue")!.summary).toMatch(/^A progressive framework/);
    expect(getTechnology("docker")!.languages).toEqual(["Many languages"]);
  });

  it("returns undefined for unknown slugs", () => {
    expect(getTechnology("not-a-tool")).toBeUndefined();
    expect(getAlternatives("not-a-tool")).toEqual([]);
  });

  it("suggests alternatives from the same category first and never the tool itself", () => {
    const alternatives = getAlternatives("react").map((t) => t.slug);
    expect(alternatives).toHaveLength(4);
    expect(alternatives).not.toContain("react");
    expect(alternatives.slice(0, 4).every((slug) => getTechnology(slug)!.category === "frontend")).toBe(true);
    expect(alternatives.slice(0, 2)).toEqual(["vue", "svelte"]);
  });
});
