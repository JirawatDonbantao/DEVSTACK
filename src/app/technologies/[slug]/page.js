import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ExternalLink } from "lucide-react";
import { CompareToggle } from "@/components/compare/compare-toggle";
import { SaveButton } from "@/components/saved/save-button";
import { Button } from "@/components/ui/button";
import { BackToResults } from "@/components/technology/remember-list-url";
import { TechMark } from "@/components/technology/tech-mark";
import { getStacksUsing } from "@/lib/starter-stacks";
import { getAlternatives, getTechnology, listTechnologies } from "@/lib/technologies";

// Pre-build one static HTML page per tool at build time; any other slug is a real 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return listTechnologies().map((technology) => ({ slug: technology.slug }));
}

export async function generateMetadata({ params }) {
  const technology = getTechnology((await params).slug);
  if (!technology) return { title: "Tool not found — DEVSTACK" };
  return { title: `${technology.name} — DEVSTACK`, description: technology.summary };
}

function Section({ title, children }) {
  return (
    <section className="border-t border-border pt-6">
      <h2 className="text-lg font-semibold">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function List({ items }) {
  return <ul className="grid gap-2">{items.map((item) => <li key={item} className="flex gap-2 leading-7 text-muted-foreground"><span aria-hidden="true" className="mt-3 size-1.5 shrink-0 rounded-full bg-role" />{item}</li>)}</ul>;
}

function ReviewedContent({ reviewed }) {
  const editorial = [["Good fit", reviewed.bestFor], ["Less suitable for", reviewed.notIdealFor], ["Strengths", reviewed.strengths], ["Trade-offs", reviewed.weaknesses]].filter(([, items]) => items.length > 0);
  return (
    <>
      <Section title="What it does">
        <ul className="grid gap-2">
          {reviewed.facts.map((fact) => (
            <li key={fact.text} className="leading-7">
              {fact.text}{" "}
              {fact.sourceNumbers.map((number) => <a key={number} href={`#source-${number}`} className="ml-1 inline-block whitespace-nowrap py-1 text-xs font-semibold text-primary hover:underline">Source {number}</a>)}
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-muted-foreground"><span className="font-semibold text-foreground">Scope:</span> {reviewed.scope}</p>
      </Section>
      <Section title="Editorial guidance">
        <div className="grid gap-5 sm:grid-cols-2">
          {editorial.map(([title, items]) => <div key={title}><h3 className="mb-2 text-sm font-semibold">{title}</h3><List items={items} /></div>)}
        </div>
      </Section>
      <Section title="Editorial ratings">
        <p className="mb-4 text-sm text-muted-foreground">Scores from 1 to 5 are DEVSTACK’s judgment with a reason for each. They are not benchmarks.</p>
        <dl className="grid gap-3">
          {reviewed.ratings.map((rating) => (
            <div key={rating.key} className="grid gap-1 sm:grid-cols-[11rem_4rem_1fr] sm:items-baseline sm:gap-3">
              <dt className="text-sm font-semibold">{rating.label}</dt>
              <dd className="font-mono text-sm text-role" aria-label={`${rating.score} out of 5`}>{rating.score}/5</dd>
              <dd className="text-sm text-muted-foreground">{rating.rationale}</dd>
            </div>
          ))}
        </dl>
      </Section>
      <Section title={`Sources (${reviewed.sources.length})`}>
        <p className="mb-3 text-sm text-muted-foreground">Content checked {reviewed.checkedOn}. Sources support the cited facts. They do not verify your installed stack.</p>
        <ol className="grid gap-3">
          {reviewed.sources.map((source, index) => (
            <li key={source.id} id={`source-${index + 1}`} className="scroll-mt-24 rounded-lg border border-border p-3">
              <p className="text-xs font-semibold text-muted-foreground">Source {index + 1}</p>
              <a href={source.url} target="_blank" rel="noopener noreferrer" className="font-medium text-primary hover:underline">{source.title}</a>
              <p className="text-sm text-muted-foreground">{source.publisher} · Source checked {source.checkedOn}</p>
              <p className="mt-1 text-sm text-muted-foreground">{source.supports}</p>
            </li>
          ))}
        </ol>
      </Section>
    </>
  );
}

function EditorialNotes({ technology }) {
  return (
    <>
      <Section title="Good fit"><p className="leading-7 text-muted-foreground">{technology.goodFit}</p></Section>
      <Section title="Main trade-off"><p className="leading-7 text-muted-foreground">{technology.tradeoff}</p></Section>
      <Section title="Common uses">
        <ul className="flex flex-wrap gap-2">{technology.useCases.map((useCase) => <li key={useCase} className="rounded-full bg-surface-raised px-3 py-1 text-sm">{useCase}</li>)}</ul>
      </Section>
      <p className="rounded-lg bg-warning-surface px-4 py-3 text-sm text-warning">
        These notes are DEVSTACK’s editorial summary and have not been checked against sources yet. Read the official documentation before relying on details.
      </p>
    </>
  );
}

export default async function TechnologyPage({ params }) {
  const technology = getTechnology((await params).slug);
  if (!technology) notFound();
  const alternatives = getAlternatives(technology.slug);
  const stacks = getStacksUsing(technology.slug);
  const websiteDiffers = technology.website !== technology.documentation;

  return (
    <article className="mx-auto w-full max-w-3xl px-5 pb-28 pt-8 sm:px-8">
      <BackToResults slug={technology.slug} className="inline-flex min-h-11 items-center text-sm font-medium text-primary hover:underline" />

      <header className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-start">
        <TechMark name={technology.name} size="lg" />
        <div className="min-w-0">
          <h1 className="text-3xl font-bold tracking-[-0.02em] sm:text-4xl">{technology.name}</h1>
          <p className="mt-2 text-lg leading-8 text-muted-foreground">{technology.summary}</p>
          <ul className="mt-4 flex flex-wrap gap-2 text-xs">
            {technology.roles.map((role) => <li key={role.id}><Link href={`/technologies?role=${role.id}`} className="inline-flex min-h-7 items-center rounded-full bg-accent px-3 text-accent-foreground hover:underline">{role.label}</Link></li>)}
            <li className="inline-flex min-h-7 items-center rounded-full bg-surface-raised px-3">Learning level: {technology.difficultyLabel}</li>
            <li className="inline-flex min-h-7 items-center rounded-full bg-surface-raised px-3">Languages: {technology.languages.join(", ")}</li>
            {technology.reviewed ? <li className="inline-flex min-h-7 items-center rounded-full bg-surface-raised px-3 text-role">Source-checked</li> : null}
          </ul>
        </div>
      </header>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Button asChild size="lg"><a href={technology.documentation} target="_blank" rel="noopener noreferrer">Read {technology.name} documentation<ExternalLink className="size-4" aria-hidden="true" /></a></Button>
        {websiteDiffers ? <Button asChild size="lg" variant="secondary"><a href={technology.website} target="_blank" rel="noopener noreferrer">Visit website<ExternalLink className="size-4" aria-hidden="true" /></a></Button> : null}
        <CompareToggle slug={technology.slug} name={technology.name} className="min-h-11 px-3.5 text-sm" />
        <SaveButton kind="tools" slug={technology.slug} name={technology.name} />
      </div>

      <div className="mt-8 grid gap-8">
        {technology.reviewed ? <ReviewedContent reviewed={technology.reviewed} /> : <EditorialNotes technology={technology} />}

        {alternatives.length > 0 ? (
          <Section title="Alternatives">
            <ul className="grid gap-2">
              {alternatives.map((alternative) => (
                <li key={alternative.slug} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border p-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <TechMark name={alternative.name} size="sm" />
                    <div className="min-w-0">
                      <Link href={`/technologies/${alternative.slug}`} className="font-medium hover:underline">{alternative.name}</Link>
                      <p className="text-sm text-muted-foreground">{alternative.summary}</p>
                    </div>
                  </div>
                  <Link href={`/compare?items=${technology.slug},${alternative.slug}`} className="inline-flex min-h-9 items-center gap-1 text-sm font-semibold text-primary hover:underline">
                    Compare<span className="sr-only"> {alternative.name} with {technology.name}</span><ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </Section>
        ) : null}

        {stacks.length > 0 ? (
          <Section title="Used in starter stacks">
            <ul className="grid gap-2">
              {stacks.map((stack) => (
                <li key={stack.slug}>
                  <Link href={`/stacks/${stack.slug}`} className="group flex items-center justify-between gap-3 rounded-lg border border-border p-3 hover:border-primary">
                    <span><span className="font-medium">{stack.name}</span><span className="block text-sm text-muted-foreground">{stack.tagline}</span></span>
                    <ArrowRight className="size-4 shrink-0 text-primary" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </Section>
        ) : null}
      </div>
    </article>
  );
}
