import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { comparisonPresets, technologies } from "@/data/catalog";
import { getExploreRole, technologiesInRole } from "@/lib/explore-roles";

// The four parts most web projects need, top to bottom in the order a request travels.
const appParts = [
  { roleId: "frontend", job: "What people see and click in the browser.", exampleSlugs: ["react", "vue", "svelte"] },
  { roleId: "backend", job: "Handles requests, rules and business logic.", exampleSlugs: ["nodejs", "fastapi", "springboot"] },
  { roleId: "data", job: "Stores data and lets your code query it.", exampleSlugs: ["postgresql", "mongodb", "prisma"] },
  { roleId: "deployment", job: "Puts the app online for other people.", exampleSlugs: ["vercel", "netlify", "docker"] },
].map((part) => {
  const tools = technologiesInRole(technologies, part.roleId);
  // Only show example names that exist in this role, so a renamed slug can't print a wrong label.
  const examples = part.exampleSlugs.map((slug) => tools.find((tool) => tool.slug === slug)?.name).filter(Boolean);
  return { ...part, label: getExploreRole(part.roleId).label, count: tools.length, examples };
});

const steps = [
  ["Explore by job", "Browse tools by the part of the app they handle."],
  ["Compare side by side", "Put two or three options next to each other."],
  ["Start from a stack", "See common combinations and why they fit together."],
];

function AppPartsDiagram() {
  return (
    <aside aria-labelledby="parts-heading" className="rounded-[var(--radius)] border border-border bg-surface p-5 sm:p-6">
      <h2 id="parts-heading" className="text-base font-semibold">How a web app fits together</h2>
      <ol className="mt-4 grid">
        {appParts.map((part, index) => (
          <li key={part.roleId}>
            {index > 0 ? <ArrowDown className="mx-auto my-1 size-4 text-role" aria-hidden="true" /> : null}
            <Link href={`/technologies?role=${part.roleId}`}
              className="group grid gap-0.5 rounded-lg border border-border bg-surface-raised px-4 py-3 transition-colors hover:border-primary focus-visible:border-primary">
              <span className="flex items-center justify-between gap-3">
                <span className="font-semibold">{part.label}</span>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-primary">{part.count} tools<ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" /></span>
              </span>
              <span className="text-sm text-muted-foreground">{part.job}</span>
              <span className="text-xs text-role">e.g. {part.examples.join(", ")}</span>
            </Link>
          </li>
        ))}
      </ol>
      <p className="mt-4 text-xs leading-5 text-muted-foreground">A conceptual flow. The tools and setup depend on your project.</p>
    </aside>
  );
}

export default function Home() {
  return (
    <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
      <section className="grid gap-10 py-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:py-20">
        <div>
          <h1 className="text-4xl font-bold leading-[1.1] tracking-[-0.03em] sm:text-6xl">Choose your project’s tools.</h1>
          <p className="mt-5 max-w-xl text-lg leading-8 text-muted-foreground">Know what each tool does. Understand its strengths and trade-offs before you commit.</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button asChild size="lg" className="h-12 px-7"><Link href="/technologies">Explore tools</Link></Button>
            <Button asChild size="lg" variant="ghost" className="h-12 text-primary hover:text-primary"><Link href="/stacks">Browse starter stacks<ArrowRight className="size-4" aria-hidden="true" /></Link></Button>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">Not sure where to start? <Link href="/recommend" className="font-semibold text-primary hover:underline">Answer 3 questions</Link></p>
        </div>
        <AppPartsDiagram />
      </section>

      <section aria-labelledby="steps-heading" className="border-t border-border py-12">
        <h2 id="steps-heading" className="text-2xl font-semibold tracking-[-0.02em]">Understand before you choose</h2>
        <ol className="mt-6 grid gap-6 md:grid-cols-3">
          {steps.map(([title, text], index) => (
            <li key={title} className="grid grid-cols-[2.25rem_1fr] gap-3">
              <span className="flex size-8 items-center justify-center rounded-full bg-surface-raised font-mono text-xs text-muted-foreground">{String(index + 1).padStart(2, "0")}</span>
              <div><h3 className="font-semibold">{title}</h3><p className="mt-1 text-sm leading-6 text-muted-foreground">{text}</p></div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="compare-heading" className="border-t border-border py-12">
        <h2 id="compare-heading" className="text-2xl font-semibold tracking-[-0.02em]">Popular comparisons</h2>
        <p className="mt-2 text-sm text-muted-foreground">Common choices people get stuck on.</p>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {comparisonPresets.map((preset) => (
            <li key={preset.slug}>
              <Link href={`/compare?items=${preset.items.join(",")}`}
                className="group flex min-h-14 items-center justify-between gap-3 rounded-[var(--radius)] border border-border bg-surface px-4 py-3 font-medium transition-colors hover:border-primary">
                {preset.name}<ArrowRight className="size-4 shrink-0 text-primary transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
