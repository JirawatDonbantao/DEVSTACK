import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { TechMark } from "@/components/technology/tech-mark";
import { listStarterStacks } from "@/lib/starter-stacks";

export const metadata = {
  title: "Starter stacks — DEVSTACK",
  description: "Six starting combinations of web tools, with the reason each tool is there and what is still missing.",
};

export default function StacksPage() {
  const stacks = listStarterStacks();
  return (
    <div className="mx-auto w-full max-w-6xl px-5 pb-20 pt-10 sm:px-8">
      <h1 className="text-3xl font-bold tracking-[-0.02em] sm:text-4xl">Start with an example</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">{stacks.length} starting points for common projects. Each one says why every tool is there and what you still need to decide.</p>

      <ul className="mt-8">
        {stacks.map((stack) => (
          <li key={stack.slug} className="grid gap-4 border-t border-border py-7 md:grid-cols-2 md:gap-10">
            <div>
              <h2 className="text-2xl font-semibold tracking-[-0.01em]"><Link href={`/stacks/${stack.slug}`} className="hover:underline">{stack.name}</Link></h2>
              <p className="mt-1 text-sm text-role">{stack.tagline}</p>
              <ul className="mt-4 flex flex-wrap gap-2" aria-label={`Tools in ${stack.name}`}>
                {stack.tools.map((tool) => (
                  <li key={tool.slug} className="flex items-center gap-2 rounded-lg bg-surface-raised py-1 pl-1 pr-3 text-sm">
                    <TechMark name={tool.technology.name} size="sm" />{tool.technology.name}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-lg leading-8">{stack.description}</p>
              <p className="mt-2 text-sm text-warning">{stack.beforeYouUse[0]}</p>
              <Link href={`/stacks/${stack.slug}`} className="mt-4 inline-flex min-h-9 items-center gap-1 font-semibold text-primary hover:underline">
                View stack<span className="sr-only"> for {stack.name}</span><ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
