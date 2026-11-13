"use client";

import Link from "next/link";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TechMark } from "@/components/technology/tech-mark";
import { useSaved } from "./saved-store";

// `tools` and `stacks` come from the server (current data), so a saved slug that no longer exists is skipped.
export function SavedList({ tools, stacks }) {
  const { saved, count, remove } = useSaved();
  const savedTools = saved.tools.map((item) => tools.find((tool) => tool.slug === item.slug)).filter(Boolean);
  const savedStacks = saved.stacks.map((item) => stacks.find((stack) => stack.slug === item.slug)).filter(Boolean);
  const compareSlugs = savedTools.slice(0, 3).map((tool) => tool.slug);

  if (count === 0) {
    return (
      <section className="mt-8 rounded-[var(--radius)] border border-dashed border-border px-5 py-12 text-center">
        <h2 className="text-lg font-semibold">Nothing saved yet.</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">Press Save on a tool or a starter stack to keep it here. Saved items stay in this browser only.</p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <Button asChild><Link href="/technologies">Explore tools</Link></Button>
          <Button asChild variant="secondary"><Link href="/stacks">Browse starter stacks</Link></Button>
        </div>
      </section>
    );
  }

  return (
    <div className="mt-8 grid gap-10">
      <section aria-labelledby="saved-tools">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="saved-tools" key={savedTools.length} className="text-xl font-semibold">Tools ({savedTools.length})</h2>
          {compareSlugs.length >= 2 ? <Button asChild size="sm"><Link href={`/compare?items=${compareSlugs.join(",")}`}>Compare {savedTools.length > 3 ? "first 3" : "these"}</Link></Button> : null}
        </div>
        {savedTools.length > 0 ? (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {savedTools.map((tool) => (
              <li key={tool.slug} className="flex items-start gap-3 rounded-[var(--radius)] border border-border bg-surface p-4">
                <TechMark name={tool.name} />
                <div className="min-w-0 flex-1">
                  <Link href={`/technologies/${tool.slug}`} className="font-semibold hover:underline">{tool.name}</Link>
                  <p className="text-xs text-role">{tool.roles}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{tool.summary}</p>
                </div>
                <button type="button" onClick={() => remove("tools", tool.slug)} aria-label={`Remove ${tool.name} from saved`} className="inline-flex size-9 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground">
                  <X className="size-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        ) : <p className="mt-3 text-sm text-muted-foreground">No tools saved.</p>}
      </section>

      <section aria-labelledby="saved-stacks">
        <h2 id="saved-stacks" key={savedStacks.length} className="text-xl font-semibold">Starter stacks ({savedStacks.length})</h2>
        {savedStacks.length > 0 ? (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {savedStacks.map((stack) => (
              <li key={stack.slug} className="flex items-start justify-between gap-3 rounded-[var(--radius)] border border-border bg-surface p-4">
                <div className="min-w-0">
                  <Link href={`/stacks/${stack.slug}`} className="font-semibold hover:underline">{stack.name}</Link>
                  <p className="text-xs text-role">{stack.tagline}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{stack.tools}</p>
                </div>
                <button type="button" onClick={() => remove("stacks", stack.slug)} aria-label={`Remove ${stack.name} from saved`} className="inline-flex size-9 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground">
                  <X className="size-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        ) : <p className="mt-3 text-sm text-muted-foreground">No starter stacks saved.</p>}
      </section>
    </div>
  );
}
