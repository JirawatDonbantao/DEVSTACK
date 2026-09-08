import { createElement, useId } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export function LoadingState({ label = "Loading content" }) {
  return (
    <div className="space-y-4 rounded-[var(--radius)] border border-border bg-surface p-5" role="status" aria-label={label} aria-busy="true">
      <span className="sr-only">{label}</span>
      <Skeleton className="h-5 w-40" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-4/5" />
    </div>
  );
}

function getHeadingTag(headingLevel) {
  return Number.isInteger(headingLevel) && headingLevel >= 1 && headingLevel <= 6
    ? `h${headingLevel}`
    : "h2";
}

function StateHeading({ headingLevel, ...props }) {
  return createElement(getHeadingTag(headingLevel), props);
}

export function EmptyState({ title, description, action, headingLevel = 2 }) {
  const headingId = useId();

  return (
    <section className="rounded-[var(--radius)] border border-dashed border-border bg-surface px-5 py-12 text-center" aria-labelledby={headingId}>
      <span className="mx-auto flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground"><Inbox className="size-5" aria-hidden="true" /></span>
      <StateHeading headingLevel={headingLevel} id={headingId} className="mt-4 text-base font-semibold">{title}</StateHeading>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">{description}</p>
      {action ? <Button asChild variant="secondary" className="mt-5"><Link href={action.href}>{action.label}<ArrowRight className="size-4" aria-hidden="true" /></Link></Button> : null}
    </section>
  );
}

export function ErrorState({ title, description, action, headingLevel = 2 }) {
  return (
    <section className="rounded-[var(--radius)] border border-danger/30 bg-surface p-5" role="alert">
      <div className="flex gap-3"><AlertTriangle className="mt-0.5 size-5 shrink-0 text-danger" aria-hidden="true" /><div><StateHeading headingLevel={headingLevel} className="font-semibold">{title}</StateHeading><p className="mt-1 text-sm leading-6 text-muted-foreground">{description}</p>{action ? <div className="mt-4">{action}</div> : null}</div></div>
    </section>
  );
}
