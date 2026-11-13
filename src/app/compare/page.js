import Link from "next/link";
import { ArrowRight, X } from "lucide-react";
import { AddToolPicker } from "@/components/compare/add-tool-picker";
import { CopyLinkButton } from "@/components/common/copy-link-button";
import { TechMark } from "@/components/technology/tech-mark";
import { comparisonPresets } from "@/data/catalog";
import { MAX_COMPARE, compareHref, parseCompareItems } from "@/lib/compare-query";
import { listTechnologies, ratingLabels } from "@/lib/technologies";
import { cn } from "@/lib/utils";

export const metadata = {
  title: "Compare tools — DEVSTACK",
  description: "Put two or three web development tools side by side: role, learning level, good fit and trade-offs.",
};

// Each row is one question; every selected tool answers it in its own column.
const rows = [
  { title: "What it does", value: (t) => t.roles.map((role) => role.label).join(", ") },
  { title: "Summary", value: (t) => t.summary },
  { title: "Learning level", value: (t) => t.difficultyLabel },
  { title: "Languages", value: (t) => t.languages.join(", ") },
  { title: "Good fit", value: (t) => t.goodFit },
  { title: "Main trade-off", value: (t) => t.tradeoff },
  { title: "Common uses", value: (t) => t.useCases.join(", ") },
];

function columns(count) {
  return count === 3 ? "md:grid-cols-3" : "md:grid-cols-2";
}

function Row({ title, technologies, render, note }) {
  return (
    <section className="border-t border-border py-5">
      <h2 className="text-base font-semibold">{title}</h2>
      {note ? <p className="mt-1 text-xs text-muted-foreground">{note}</p> : null}
      <div className={cn("mt-3 grid gap-4", columns(technologies.length))}>
        {technologies.map((technology) => (
          <div key={technology.slug} className="min-w-0">
            <p className="text-xs font-semibold text-role">{technology.name}</p>
            <div className="mt-1 leading-7">{render(technology)}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Presets() {
  return (
    <section aria-labelledby="presets" className="mt-10">
      <h2 id="presets" className="text-lg font-semibold">Popular comparisons</h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {comparisonPresets.map((preset) => (
          <li key={preset.slug}>
            <Link href={compareHref(preset.items)} className="group flex min-h-14 items-center justify-between gap-3 rounded-[var(--radius)] border border-border bg-surface px-4 py-3 font-medium hover:border-primary">
              {preset.name}<ArrowRight className="size-4 shrink-0 text-primary" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default async function ComparePage({ searchParams }) {
  const params = await searchParams;
  const { items } = params;
  const { technologies, notices, differentJobs } = parseCompareItems(items);
  const slugs = technologies.map((technology) => technology.slug);
  const options = listTechnologies().map((t) => ({ slug: t.slug, name: t.name, roles: t.roles.map((role) => role.label).join(", ") }));
  const anyRated = technologies.some((technology) => technology.reviewed);

  // key: rebuild the content when the URL changes, so a machine-translated page never keeps stale text.
  return (
    <div key={JSON.stringify(params)} className="mx-auto w-full max-w-6xl px-5 pb-20 pt-10 sm:px-8">
      <h1 className="text-3xl font-bold tracking-[-0.02em] sm:text-4xl">Compare tools</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">Put two or three options side by side. There is no overall winner: choose by the job and the trade-off that matters to your project.</p>

      {notices.map((notice) => <p key={notice} className="mt-4 rounded-md bg-warning-surface px-3 py-2 text-sm text-warning">{notice}</p>)}

      {technologies.length > 0 ? (
        <div className={cn("mt-8 grid gap-4", columns(Math.max(technologies.length, 2)))}>
          {technologies.map((technology) => (
            <div key={technology.slug} className="flex items-start justify-between gap-3 rounded-[var(--radius)] border border-border bg-surface p-4">
              <div className="flex min-w-0 items-center gap-3">
                <TechMark name={technology.name} />
                <div className="min-w-0">
                  <Link href={`/technologies/${technology.slug}`} className="text-lg font-semibold hover:underline">{technology.name}</Link>
                  <p className="text-xs text-role">{technology.roles.map((role) => role.label).join(" · ")}</p>
                </div>
              </div>
              <Link href={compareHref(slugs.filter((slug) => slug !== technology.slug))} scroll={false}
                className="inline-flex size-9 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground" aria-label={`Remove ${technology.name}`}>
                <X className="size-4" aria-hidden="true" />
              </Link>
            </div>
          ))}
        </div>
      ) : null}

      {technologies.length < MAX_COMPARE ? (
        <div className="mt-6">
          <AddToolPicker options={options} selected={slugs} />
          {technologies.length === 1 ? <p className="mt-2 text-sm text-muted-foreground">Add one more tool to start comparing.</p> : null}
        </div>
      ) : null}

      {technologies.length >= 2 ? (
        <div className="mt-8">
          {differentJobs ? <p className="mb-4 rounded-md bg-accent px-3 py-2 text-sm text-accent-foreground">{differentJobs}</p> : null}
          {rows.map((row) => <Row key={row.title} title={row.title} technologies={technologies} render={(t) => <p className="text-muted-foreground">{row.value(t)}</p>} />)}
          {anyRated ? (
            <Row title="Editorial ratings" note="1–5, DEVSTACK’s judgment with reasons on each tool page. Not benchmarks. Only source-checked tools are rated."
              technologies={technologies}
              render={(t) => t.reviewed ? (
                <dl className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 text-sm">
                  {t.reviewed.ratings.map((rating) => <div key={rating.key} className="contents"><dt className="text-muted-foreground">{ratingLabels[rating.key]}</dt><dd className="font-mono text-role">{rating.score}/5</dd></div>)}
                </dl>
              ) : <p className="text-sm text-muted-foreground">Not rated yet.</p>} />
          ) : null}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
            <p className="text-sm text-muted-foreground">No overall winner. Choose by role and trade-off.</p>
            <CopyLinkButton />
          </div>
        </div>
      ) : (
        <Presets />
      )}
    </div>
  );
}
