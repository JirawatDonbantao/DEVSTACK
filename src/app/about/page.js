import Link from "next/link";
import { listTechnologies } from "@/lib/technologies";
import { listStarterStacks } from "@/lib/starter-stacks";

export const metadata = {
  title: "About — DEVSTACK",
  description: "What DEVSTACK is, who it is for, and where its information comes from.",
};

const builtWith = [
  ["nextjs", "Next.js 16 (App Router)", "Pages are Server Components; only the compare picker and buttons run in the browser."],
  ["react", "React 19", "UI components."],
  ["tailwindcss", "Tailwind CSS 4", "Styling with design tokens for light and dark themes."],
  ["typescript", "TypeScript", "Data contracts, search and compare logic."],
  ["vitest", "Vitest", "Unit and component tests."],
  ["playwright", "Playwright", "Browser tests for the main journey."],
];

function Section({ title, children }) {
  return (
    <section className="border-t border-border pt-6">
      <h2 className="text-xl font-semibold">{title}</h2>
      <div className="mt-3 grid gap-3 leading-7 text-muted-foreground">{children}</div>
    </section>
  );
}

export default function AboutPage() {
  const tools = listTechnologies();
  const reviewed = tools.filter((tool) => tool.reviewed).length;
  return (
    <div className="mx-auto w-full max-w-3xl px-5 pb-20 pt-10 sm:px-8">
      <h1 className="text-3xl font-bold tracking-[-0.02em] sm:text-4xl">About DEVSTACK</h1>
      <p className="mt-3 text-lg leading-8 text-muted-foreground">DEVSTACK helps you answer one question: for what I want to build, which tools should I use, and why?</p>

      <div className="mt-8 grid gap-8">
        <Section title="Who it is for">
          <p>Students and beginner developers choosing tools for a first project or a final-year project, who want to know what each tool does before they commit to it.</p>
        </Section>

        <Section title="What you can do">
          <ul className="grid gap-1.5">
            <li><Link href="/technologies" className="font-medium text-primary hover:underline">Explore {tools.length} tools</Link> by the part of the app they handle.</li>
            <li><Link href="/compare" className="font-medium text-primary hover:underline">Compare two or three tools</Link> side by side and share the link.</li>
            <li><Link href="/stacks" className="font-medium text-primary hover:underline">Start from {listStarterStacks().length} starter stacks</Link> that explain why each tool is there.</li>
            <li><Link href="/recommend" className="font-medium text-primary hover:underline">Answer three questions</Link> and get a suggested starter stack with reasons.</li>
            <li><Link href="/builder" className="font-medium text-primary hover:underline">Build your own stack</Link> and see which tools work together, need setup, or don’t fit.</li>
          </ul>
        </Section>

        <Section title="Where the information comes from">
          <p>{reviewed} tools are marked <span className="font-medium text-foreground">Source-checked</span>: their facts were read against official documentation, each fact links to its source, and the date it was checked is shown.</p>
          <p>The other notes (good fit, main trade-off) are DEVSTACK’s editorial summary. They are labelled as not yet source-checked, and every tool links to its official documentation.</p>
          <p>Ratings from 1 to 5 appear only for source-checked tools. They are editorial judgments with a reason for each score, not benchmarks or popularity data.</p>
        </Section>

        <Section title="Privacy">
          <p>There are no accounts. Tools you pick with “+ Compare” are kept in this browser tab only. Items you Save are kept in this browser’s local storage and never sent to a server.</p>
        </Section>

        <Section title="How it is built">
          <ul className="grid gap-2">
            {builtWith.map(([slug, name, role]) => (
              <li key={slug}><Link href={`/technologies/${slug}`} className="font-medium text-foreground hover:underline">{name}</Link> — {role}</li>
            ))}
          </ul>
          <p>Tool data lives in typed files in the repository, so every page can be generated ahead of time. A database is planned for a later version.</p>
        </Section>
      </div>
    </div>
  );
}
