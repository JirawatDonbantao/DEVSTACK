import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowDown, ArrowRight } from "lucide-react";
import { SaveButton } from "@/components/saved/save-button";
import { TechMark } from "@/components/technology/tech-mark";
import { difficultyLabels } from "@/lib/technologies";
import { getStarterStack, listStarterStacks } from "@/lib/starter-stacks";
import { builderHrefForTools } from "@/lib/builder";

export const dynamicParams = false;

export function generateStaticParams() {
  return listStarterStacks().map((stack) => ({ slug: stack.slug }));
}

export async function generateMetadata({ params }) {
  const stack = getStarterStack((await params).slug);
  return stack ? { title: `${stack.name} — DEVSTACK`, description: stack.description } : { title: "Stack not found — DEVSTACK" };
}

export default async function StackPage({ params }) {
  const stack = getStarterStack((await params).slug);
  if (!stack) notFound();

  return (
    <article className="mx-auto w-full max-w-6xl px-5 pb-20 pt-8 sm:px-8">
      <Link href="/stacks" className="inline-flex min-h-11 items-center text-sm font-medium text-primary hover:underline">← All starter stacks</Link>
      <h1 className="mt-6 text-3xl font-bold tracking-[-0.02em] sm:text-4xl">{stack.name}</h1>
      <p className="mt-2 max-w-2xl text-lg text-muted-foreground">{stack.description}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <SaveButton kind="stacks" slug={stack.slug} name={stack.name} />
        <Link href={builderHrefForTools(stack.tools.map((tool) => tool.slug))} className="inline-flex min-h-11 items-center gap-1.5 rounded-md border border-border px-3.5 text-sm font-semibold text-muted-foreground hover:border-primary hover:text-foreground">Open in Builder</Link>
      </div>
      <ul className="mt-4 flex flex-wrap gap-2 text-xs">
        <li className="rounded-full bg-accent px-3 py-1 text-accent-foreground">{stack.tagline}</li>
        <li className="rounded-full bg-surface-raised px-3 py-1">Level: {difficultyLabels[stack.level]}</li>
        <li className="rounded-full bg-surface-raised px-3 py-1">For: {stack.projectTypes.join(", ")}</li>
        {stack.basedOnReviewedSample ? <li className="rounded-full bg-surface-raised px-3 py-1 text-role">Based on a source-checked example</li> : null}
      </ul>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section aria-labelledby="flow" className="rounded-[var(--radius)] border border-border bg-surface p-5">
          <h2 id="flow" className="font-semibold">How the pieces connect</h2>
          <ol className="mt-4">
            {stack.tools.map((tool, index) => (
              <li key={tool.slug}>
                {index > 0 ? <ArrowDown className="mx-5 my-1 size-4 text-role" aria-hidden="true" /> : null}
                <div className="flex items-center gap-3">
                  <TechMark name={tool.technology.name} />
                  <div>
                    <Link href={`/technologies/${tool.slug}`} className="font-semibold hover:underline">{tool.technology.name}</Link>
                    <p className="text-sm text-muted-foreground">{tool.job}</p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-xs text-muted-foreground">Each tool and the job it does in this stack.</p>
        </section>

        <div className="grid content-start gap-6">
          <section>
            <h2 className="text-xl font-semibold">Why this starting point</h2>
            <p className="mt-2 leading-7 text-muted-foreground">{stack.why}</p>
          </section>
          <section className="rounded-[var(--radius)] bg-warning-surface p-4">
            <h2 className="font-semibold text-warning">Before you use it</h2>
            <ul className="mt-2 grid gap-1.5 text-sm leading-6">{stack.beforeYouUse.map((item) => <li key={item}>{item}</li>)}</ul>
          </section>
          <section>
            <h2 className="text-xl font-semibold">Trade-offs</h2>
            <ul className="mt-2 grid gap-1.5 leading-7 text-muted-foreground">{stack.tradeoffs.map((item) => <li key={item}>{item}</li>)}</ul>
          </section>
        </div>
      </div>

      <section aria-labelledby="tools" className="mt-10">
        <h2 id="tools" className="text-xl font-semibold">Why each tool is here</h2>
        <ul className="mt-4 grid gap-3 md:grid-cols-2">
          {stack.tools.map((tool) => (
            <li key={tool.slug} className="rounded-[var(--radius)] border border-border bg-surface p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-role">{tool.job}</p>
              <p className="mt-1 font-semibold">{tool.technology.name}</p>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">{tool.why}</p>
              <Link href={`/technologies/${tool.slug}`} className="mt-3 inline-flex min-h-9 items-center gap-1 text-sm font-semibold text-primary hover:underline">
                Details and alternatives<span className="sr-only"> for {tool.technology.name}</span><ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
