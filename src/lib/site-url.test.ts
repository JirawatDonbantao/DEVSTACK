import { describe, expect, it } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { siteUrl } from "@/lib/site-url";

describe("siteUrl", () => {
  it("prefers an explicit URL, then Vercel's production host, then localhost", () => {
    expect(siteUrl({ NEXT_PUBLIC_SITE_URL: "https://devstack.example/", VERCEL_PROJECT_PRODUCTION_URL: "x.vercel.app" })).toBe("https://devstack.example");
    expect(siteUrl({ VERCEL_PROJECT_PRODUCTION_URL: "devstack.vercel.app" })).toBe("https://devstack.vercel.app");
    expect(siteUrl({ NEXT_PUBLIC_SITE_URL: "not a url" })).toBe("http://localhost:3000");
    expect(siteUrl({})).toBe("http://localhost:3000");
  });
});

describe("sitemap and robots", () => {
  it("lists main sections, every tool and every stack with absolute unique URLs", () => {
    const urls = sitemap().map((entry) => entry.url);
    expect(urls).toContain(`${siteUrl()}/technologies/react`);
    expect(urls).toContain(`${siteUrl()}/stacks/nextjs-fullstack`);
    expect(urls.length).toBe(7 + 72 + 6);
    expect(new Set(urls).size).toBe(urls.length);
    for (const url of urls) expect(url).toMatch(/^https?:\/\//);
  });

  it("points crawlers at the sitemap and away from internal pages", () => {
    const result = robots();
    expect(result.sitemap).toBe(`${siteUrl()}/sitemap.xml`);
    expect(result.rules.disallow).toContain("/ui-audit");
  });
});
