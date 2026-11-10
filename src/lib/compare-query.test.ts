import { describe, expect, it } from "vitest";
import { compareHref, parseCompareItems } from "@/lib/compare-query";

const slugs = (raw: string | string[] | undefined) => parseCompareItems(raw).technologies.map((t) => t.slug);

describe("parseCompareItems", () => {
  it("reads comma-separated and repeated params in order", () => {
    expect(slugs("react,vue")).toEqual(["react", "vue"]);
    expect(slugs(["react", "vue,svelte"])).toEqual(["react", "vue", "svelte"]);
    expect(slugs(" React , VUE ")).toEqual(["react", "vue"]);
    expect(parseCompareItems(undefined)).toEqual({ technologies: [], notices: [], differentJobs: null });
  });

  it("drops duplicates and unknown slugs with a notice", () => {
    const result = parseCompareItems("react,react,nope,vue");
    expect(result.technologies.map((t) => t.slug)).toEqual(["react", "vue"]);
    expect(result.notices).toHaveLength(2);
    expect(result.notices[1]).toContain("nope");
  });

  it("keeps the first three and says so", () => {
    const result = parseCompareItems("react,vue,svelte,angular");
    expect(result.technologies).toHaveLength(3);
    expect(result.notices[0]).toMatch(/up to 3/);
  });

  it("explains when tools do different jobs, but not for full-stack vs frontend", () => {
    expect(parseCompareItems("react,postgresql").differentJobs).toMatch(/different jobs/);
    expect(parseCompareItems("react,nextjs").differentJobs).toBeNull();
    expect(parseCompareItems("express,nextjs").differentJobs).toBeNull();
  });
});

describe("compareHref", () => {
  it("builds the share URL", () => {
    expect(compareHref(["react", "vue"])).toBe("/compare?items=react,vue");
    expect(compareHref([])).toBe("/compare");
  });
});
