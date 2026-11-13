import Form from "next/form";
import Link from "next/link";
import { CircleAlert, CircleCheck, CircleHelp, Wrench } from "lucide-react";
import { CopyLinkButton } from "@/components/common/copy-link-button";
import { Button } from "@/components/ui/button";
import { builderSlots, checkStack, optionsForSlot, parseBuilder } from "@/lib/builder";
import { listStarterStacks } from "@/lib/starter-stacks";
import { cn } from "@/lib/utils";

export const metadata = {
  title: "Stack Builder — DEVSTACK",
  description: "Pick one tool for each part of your app and see which pairs work together, need setup, or don't fit.",
};

const statusStyle = {
  conflict: { label: "Doesn’t fit", icon: CircleAlert, className: "text-danger" },
  setup: { label: "Needs setup", icon: Wrench, className: "text-warning" },
  works: { label: "Works together", icon: CircleCheck, className: "text-role" },
};

// Server Component: choices are plain <select>s in a GET form, so the stack is in the URL and can be shared.
// The checking rules live in lib/builder.ts; the pair notes in data/compatibility.ts.
export default async function BuilderPage({ searchParams }) {
  const params = await searchParams;
  const { selection, notices } = parseBuilder(params);
  const { tools, known, unknown, tips } = checkStack(selection);
  const counts = { conflict: 0, setup: 0, works: 0 };
  for (const pair of known) counts[pair.status] += 1;

  // key: rebuild the content when the URL changes, so a machine-translated page never keeps stale text.
  return (
    <div key={JSON.stringify(params)} className="mx-auto w-full max-w-5xl px-5 pb-20 pt-10 sm:px-8">
      <h1 className="text-3xl font-bold tracking-[-0.02em] sm:text-4xl">Stack Builder</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">Pick one tool for each part you need, then check which pairs work together. Leave a part empty if your project doesn’t need it.</p>
      {notices.map((notice) => <p key={notice} className="mt-4 rounded-md bg-warning-surface px-3 py-2 text-sm text-warning">{notice}</p>)}

      <Form action="/builder" className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {builderSlots.map((slot) => (
          <div key={slot.id}>
            <label htmlFor={`slot-${slot.id}`} className="block text-sm font-medium">{slot.label}</label>
            <p id={`slot-${slot.id}-hint`} className="mb-1.5 text-xs text-muted-foreground">{slot.hint}</p>
            <select id={`slot-${slot.id}`} name={slot.id} aria-describedby={`slot-${slot.id}-hint`} defaultValue={selection[slot.id]?.slug ?? ""} key={selection[slot.id]?.slug ?? "none"}
              className="h-11 w-full rounded-[var(--radius)] border border-border bg-surface px-3 text-base outline-none focus:border-primary">
              <option value="">Not needed / undecided</option>
              {optionsForSlot(slot.id).map((technology) => <option key={technology.slug} value={technology.slug}>{technology.name}</option>)}
            </select>
          </div>
        ))}
        <div className="flex flex-wrap items-center gap-3 sm:col-span-2 lg:col-span-3">
          <Button type="submit" size="lg">Check my stack</Button>
          {tools.length > 0 ? <Link href="/builder" className="inline-flex min-h-11 items-center text-sm text-primary hover:underline">Start over</Link> : null}
        </div>
      </Form>

      {tools.length === 0 ? (
        <section aria-labelledby="start" className="mt-10">
          <h2 id="start" className="text-lg font-semibold">Or start from a starter stack</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {listStarterStacks().map((stack) => <li key={stack.slug}><Link href={`/stacks/${stack.slug}`} className="inline-flex min-h-9 items-center rounded-full border border-border px-3.5 text-sm hover:border-primary">{stack.name}</Link></li>)}
          </ul>
        </section>
      ) : (
        <section aria-labelledby="check" className="mt-10 grid gap-6">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 id="check" className="text-xl font-semibold">How your tools fit</h2>
            <p className="text-sm text-muted-foreground" role="status">
              {counts.conflict} {counts.conflict === 1 ? "doesn’t" : "don’t"} fit · {counts.setup} {counts.setup === 1 ? "needs" : "need"} setup · {counts.works} {counts.works === 1 ? "works" : "work"} together · {unknown.length} not checked
            </p>
          </div>

          {tips.length > 0 ? <ul className="grid gap-1 rounded-md bg-accent px-4 py-3 text-sm text-accent-foreground">{tips.map((tip) => <li key={tip}>{tip}</li>)}</ul> : null}

          {known.length > 0 ? (
            <ul className="grid gap-2">
              {known.map((pair) => {
                const style = statusStyle[pair.status];
                const Icon = style.icon;
                return (
                  <li key={`${pair.left.slug}-${pair.right.slug}`} className="flex gap-3 rounded-[var(--radius)] border border-border bg-surface p-4">
                    <Icon className={cn("mt-0.5 size-5 shrink-0", style.className)} aria-hidden="true" />
                    <div>
                      <p className="font-semibold">{pair.left.name} + {pair.right.name} <span className={cn("ml-1 text-sm font-medium", style.className)}>{style.label}</span></p>
                      <p className="text-sm text-muted-foreground">{pair.note}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : null}

          {unknown.length > 0 ? (
            <details className="rounded-[var(--radius)] border border-border p-4">
              <summary className="flex cursor-pointer items-center gap-2 font-semibold">
                <CircleHelp className="size-5 text-muted-foreground" aria-hidden="true" />No information yet for {unknown.length} {unknown.length === 1 ? "pair" : "pairs"}
              </summary>
              <p className="mt-2 text-sm text-muted-foreground">These parts connect directly, but DEVSTACK has no note for them yet. That does not mean they work or fail: check each tool’s documentation.</p>
              <ul className="mt-2 flex flex-wrap gap-2 text-sm">
                {unknown.map(([left, right]) => <li key={`${left.slug}-${right.slug}`} className="rounded-md bg-surface-raised px-2.5 py-1">{left.name} + {right.name}</li>)}
              </ul>
            </details>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
            <p className="text-sm text-muted-foreground">Notes are DEVSTACK’s editorial summary of each project’s docs, not a tested setup.</p>
            <CopyLinkButton />
          </div>
        </section>
      )}
    </div>
  );
}
