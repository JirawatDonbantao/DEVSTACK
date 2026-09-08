import Link from "next/link";
import { ArrowRight, BookOpen, Boxes, Braces, GitCompareArrows, Route, Search, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { learningPaths, stackTemplates, technologies } from "@/data/catalog";

const questions = [
  ["I know what I want to build", "Get a stack recommendation with reasons."],
  ["I know a tool by name", "Understand where it fits and what it trades off."],
  ["I have a shortlist", "Compare options in the context of your project."],
];

export default function Home() {
  return (
    <div>
      <section className="border-b border-border">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:px-8 lg:py-24">
          <div className="self-center">
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-primary"><Braces className="size-4" aria-hidden="true" />A decision system for developers</p>
            <h1 className="mt-5 max-w-3xl text-4xl font-semibold leading-[1.05] tracking-[-0.045em] sm:text-5xl lg:text-6xl">Choose tools with reasons, not hype.</h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">DEVSTACK connects technologies, trade-offs, compatible combinations, and learning paths—so your next project starts with a decision you can explain.</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row"><Button asChild size="lg"><Link href="/recommend"><Sparkles className="size-4" aria-hidden="true" />Find my stack</Link></Button><Button asChild size="lg" variant="secondary"><Link href="/technologies"><Search className="size-4" aria-hidden="true" />Explore technologies</Link></Button></div>
          </div>
          <aside className="rounded-[var(--radius)] border border-border bg-surface p-5 shadow-sm sm:p-7" aria-label="Questions DEVSTACK can answer">
            <div className="flex items-center justify-between border-b border-border pb-4"><div><p className="text-sm font-semibold">Start from what you know</p><p className="mt-1 text-xs text-muted-foreground">There is no wrong entry point.</p></div><span className="flex size-9 items-center justify-center rounded-lg bg-accent text-accent-foreground"><Route className="size-4" aria-hidden="true" /></span></div>
            <div className="divide-y divide-border">{questions.map(([title, text], index) => <div key={title} className="grid grid-cols-[2rem_1fr] gap-3 py-5"><span className="font-mono text-xs font-semibold text-primary">0{index + 1}</span><div><h2 className="text-sm font-semibold">{title}</h2><p className="mt-1 text-sm leading-6 text-muted-foreground">{text}</p></div></div>)}</div>
          </aside>
        </div>
      </section>

      <section className="border-b border-border bg-surface" aria-label="DEVSTACK catalog summary">
        <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-y divide-border px-4 sm:px-6 md:grid-cols-4 md:divide-y-0 lg:px-8">
          {[[technologies.length, "Technologies"], [stackTemplates.length, "Stack templates"], [learningPaths.length, "Learning paths"], ["3", "Decision tools"]].map(([value, label]) => <div key={label} className="px-4 py-6 text-center"><p className="text-2xl font-semibold tracking-tight">{value}</p><p className="mt-1 text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">{label}</p></div>)}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="max-w-2xl"><p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">One connected workflow</p><h2 className="mt-3 text-3xl font-semibold tracking-[-0.035em]">Move from confusion to a practical starting point.</h2><p className="mt-3 leading-7 text-muted-foreground">Each tool answers a different question, but they share the same catalog and decision logic.</p></div>
        <div className="mt-10 grid gap-px overflow-hidden rounded-[var(--radius)] border border-border bg-border md:grid-cols-3">
          {[
            { href: "/technologies", icon: Boxes, title: "Discover", text: "See what exists and learn the role each tool plays." },
            { href: "/compare", icon: GitCompareArrows, title: "Compare", text: "Evaluate trade-offs without pretending one tool wins everywhere." },
            { href: "/builder", icon: Route, title: "Build", text: "Assemble a stack and identify combinations that need attention." },
          ].map(({ href, icon: Icon, title, text }) => <Link key={href} href={href} className="group bg-surface p-6 transition-colors hover:bg-surface-raised"><Icon className="size-5 text-primary" aria-hidden="true" /><h3 className="mt-8 text-lg font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{text}</p><span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">Open tool<ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" /></span></Link>)}
        </div>
        <div className="mt-8 flex items-center gap-3 rounded-[var(--radius)] border border-border bg-muted px-5 py-4"><BookOpen className="size-5 shrink-0 text-primary" aria-hidden="true" /><p className="text-sm text-muted-foreground"><span className="font-semibold text-foreground">Decided what to use?</span> Follow a structured learning path instead of collecting disconnected tutorials.</p><Link href="/learning-paths" className="ml-auto hidden shrink-0 text-sm font-semibold text-primary sm:inline-flex">View paths</Link></div>
      </section>
    </div>
  );
}
