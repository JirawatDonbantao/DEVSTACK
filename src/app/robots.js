import { siteUrl } from "@/lib/site-url";

export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/ui-audit", "/favorites"] },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
