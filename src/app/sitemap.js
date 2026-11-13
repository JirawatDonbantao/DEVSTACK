import { listStarterStacks } from "@/lib/starter-stacks";
import { siteUrl } from "@/lib/site-url";
import { listTechnologies } from "@/lib/technologies";

// Lists every public page: main sections, the 72 tool pages and the starter stacks.
export default function sitemap() {
  const base = siteUrl();
  const sections = ["", "/technologies", "/stacks", "/compare", "/builder", "/recommend", "/about"];
  return [
    ...sections.map((path) => ({ url: `${base}${path}`, changeFrequency: "weekly", priority: path === "" ? 1 : 0.8 })),
    ...listTechnologies().map((technology) => ({ url: `${base}/technologies/${technology.slug}`, changeFrequency: "monthly", priority: 0.6 })),
    ...listStarterStacks().map((stack) => ({ url: `${base}/stacks/${stack.slug}`, changeFrequency: "monthly", priority: 0.6 })),
  ];
}
