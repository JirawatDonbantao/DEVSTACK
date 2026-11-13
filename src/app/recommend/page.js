import Form from "next/form";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TechMark } from "@/components/technology/tech-mark";
import { languageOptions, levelOptions, parseRecommendAnswers, projectTypeOptions, recommendStacks } from "@/lib/stack-recommender";
import { cn } from "@/lib/utils";

export const metadata = {
  title: "Help me choose — DEVSTACK",
  description: "Answer three questions and get a starter stack that fits your project, with the reasons.",
};

function Question({ legend, name, options, value }) {
  return (
    <fieldset className="grid gap-3">
      <legend className="mb-1 text-lg font-semibold">{legend}</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {options.map((option) => (
          <label key={option.id}
            className="flex min-h-14 cursor-pointer items-start gap-3 rounded-[var(--radius)] border border-border bg-surface p-3 has-[:checked]:border-primary has-[:checked]:bg-accent has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring">
            <input type="radio" name={name} value={option.id} defaultChecked={value === option.id} required className="mt-1 size-4 accent-[var(--primary)]" />
            <span>
              <span className="block font-medium">{option.label}</span>
              {option.hint ? <span className="block text-sm text-muted-foreground">{option.hint}</span> : null}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Result({ result, best }) {
  const { stack } = result;
  return (
    <article className={cn("rounded-[var(--radius)] border bg-surface p-5", best ? "border-primary" : "border-border")}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className={cn("font-semibold", best ? "text-2xl" : "text-lg")}>{stack.name}</h3>
        <span className={cn("rounded-full px-3 py-0.5 text-xs font-semibold", best ? "bg-primary text-primary-foreground" : "bg-surface-raised text-muted-foreground")}>{best ? `Best fit · ${result.strength}` : result.strength}</span>
      </div>
      <p className="mt-1 text-muted-foreground">{stack.description}</p>
      <ul className="mt-3 flex flex-wrap gap-2" aria-label={`Tools in ${stack.name}`}>
        {stack.tools.map((tool) => <li key={tool.slug} className="flex items-center gap-2 rounded-lg bg-surface-raised py-1 pl-1 pr-3 text-sm"><TechMark name={tool.technology.name} size="sm" />{tool.technology.name}</li>)}
      </ul>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {result.reasons.length > 0 ? (
          <div>
            <h4 className="text-sm font-semibold">Why it fits</h4>
            <ul className="mt-1 grid gap-1 text-sm text-muted-foreground">{result.reasons.map((reason) => <li key={reason}>✓ {reason}</li>)}</ul>
          </div>
        ) : null}
        {result.cautions.length > 0 ? (
          <div>
            <h4 className="text-sm font-semibold text-warning">Keep in mind</h4>
            <ul className="mt-1 grid gap-1 text-sm text-muted-foreground">{result.cautions.map((caution) => <li key={caution}>! {caution}</li>)}</ul>
          </div>
        ) : null}
      </div>
      {best ? <p className="mt-4 rounded-md bg-warning-surface px-3 py-2 text-sm text-warning">Before you start: {stack.beforeYouUse[0]}</p> : null}
      <Link href={`/stacks/${stack.slug}`} className="mt-4 inline-flex min-h-9 items-center gap-1 font-semibold text-primary hover:underline">
        See the full stack<span className="sr-only"> for {stack.name}</span><ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    </article>
  );
}

// Server Component: the answers travel in the URL (?type=&level=&lang=), so results can be shared and
// the form works without JavaScript. The scoring rules live in lib/stack-recommender.ts.
export default async function RecommendPage({ searchParams }) {
  const params = await searchParams;
  const { answers, complete, notice } = parseRecommendAnswers(params);
  const results = complete ? recommendStacks(answers) : [];

  // key: rebuild the content when the URL changes, so a machine-translated page never keeps stale text.
  return (
    <div key={JSON.stringify(params)} className="mx-auto w-full max-w-4xl px-5 pb-20 pt-10 sm:px-8">
      <h1 className="text-3xl font-bold tracking-[-0.02em] sm:text-4xl">Help me choose</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">Answer three questions. We suggest a starter stack and explain why, including what does not fit.</p>
      {notice ? <p className="mt-4 rounded-md bg-warning-surface px-3 py-2 text-sm text-warning">{notice}</p> : null}

      {results.length > 0 ? (
        <section aria-labelledby="results" className="mt-8 grid gap-4">
          <h2 id="results" className="text-xl font-semibold">Your suggestions</h2>
          {results.map((result, index) => <Result key={result.stack.slug} result={result} best={index === 0} />)}
          <p className="text-sm text-muted-foreground">Suggestions come from fixed rules about project type, language and experience. They are a starting point, not a guarantee. <a href="#questions" className="text-primary hover:underline">Change your answers</a></p>
        </section>
      ) : null}

      <Form action="/recommend" id="questions" className={cn("grid scroll-mt-24 gap-8", results.length > 0 ? "mt-12 border-t border-border pt-8" : "mt-8")}>
        <Question legend="1. What are you building?" name="type" options={projectTypeOptions} value={answers.type} />
        <Question legend="2. How much web development have you done?" name="level" options={levelOptions} value={answers.level} />
        <Question legend="3. Which language would you like to use?" name="lang" options={languageOptions} value={answers.lang} />
        <div><Button type="submit" size="lg" className="h-12 px-7">{results.length > 0 ? "Update suggestions" : "Show my stack"}</Button></div>
      </Form>
    </div>
  );
}
