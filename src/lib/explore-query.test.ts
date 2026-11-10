import { describe, expect, it } from "vitest";
import { MAX_QUERY_LENGTH, exploreHref, parseExploreQuery, searchTechnologies } from "@/lib/explore-query";
import { listTechnologies } from "@/lib/technologies";

const all = listTechnologies();

describe("parseExploreQuery", () => {
  it("defaults to everything, A–Z", () => {
    expect(parseExploreQuery({})).toEqual({ q: "", role: null, sort: "az", queryTooLong: false, notices: [] });
  });

  it("trims the query and accepts known roles and sorts", () => {
    expect(parseExploreQuery({ q: "  sql ", role: "data", sort: "easiest" })).toMatchObject({ q: "sql", role: "data", sort: "easiest", notices: [] });
  });

  it("resets unknown or conflicting values with a notice instead of guessing", () => {
    const unknown = parseExploreQuery({ role: "wizard", sort: "popular" });
    expect(unknown).toMatchObject({ role: null, sort: "az" });
    expect(unknown.notices).toHaveLength(1);
    const conflict = parseExploreQuery({ q: ["react", "vue"], role: ["data", "data"] });
    expect(conflict).toMatchObject({ q: "", role: "data" });
    expect(conflict.notices).toHaveLength(1);
  });

  it("flags an overly long query rather than truncating it", () => {
    const long = "a".repeat(MAX_QUERY_LENGTH + 1);
    expect(parseExploreQuery({ q: long })).toMatchObject({ q: long, queryTooLong: true });
  });
});

describe("exploreHref", () => {
  it("omits defaults and keeps the rest", () => {
    expect(exploreHref({})).toBe("/technologies");
    expect(exploreHref({ q: "sql", role: "data", sort: "az" })).toBe("/technologies?q=sql&role=data");
    expect(exploreHref({ sort: "easiest" })).toBe("/technologies?sort=easiest");
    expect(exploreHref({ q: "c# & .net" })).toBe("/technologies?q=c%23+%26+.net");
  });
});

describe("searchTechnologies", () => {
  it("matches name, summary, role labels and common uses case-insensitively", () => {
    expect(searchTechnologies(all, { q: "REACT", role: null, sort: "az", queryTooLong: false }).map((t) => t.slug)).toContain("react");
    expect(searchTechnologies(all, { q: "browser ui", role: null, sort: "az", queryTooLong: false }).map((t) => t.slug)).toContain("vue");
    expect(searchTechnologies(all, { q: "e-commerce", role: null, sort: "az", queryTooLong: false }).map((t) => t.slug)).toContain("nextjs");
  });

  it("combines text and role with AND", () => {
    const results = searchTechnologies(all, { q: "python", role: "backend", sort: "az", queryTooLong: false }).map((t) => t.slug);
    expect(results).toContain("fastapi");
    expect(results).toContain("django");
    expect(results).not.toContain("python");
    expect(results).not.toContain("sqlalchemy");
  });

  it("sorts easiest first by learning level, then name", () => {
    const results = searchTechnologies(all, { q: "", role: "frontend", sort: "easiest", queryTooLong: false });
    const levels = results.map((t) => t.difficulty);
    expect(levels.indexOf("advanced")).toBeGreaterThan(levels.lastIndexOf("beginner"));
  });

  it("returns nothing for a query that matches nothing, and ignores an over-long query", () => {
    expect(searchTechnologies(all, { q: "zzzz-nothing", role: null, sort: "az", queryTooLong: false })).toEqual([]);
    expect(searchTechnologies(all, { q: "zzzz", role: null, sort: "az", queryTooLong: true })).toHaveLength(all.length);
  });
});
