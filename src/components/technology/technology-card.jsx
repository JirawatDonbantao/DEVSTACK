import Link from "next/link";
import { CompareToggle } from "@/components/compare/compare-toggle";
import { TechMark } from "./tech-mark";

// One card in the Explore grid. The tool name is the only link; a stretched ::after makes the whole
// card clickable without nesting the Compare button inside the link.
export function TechnologyCard({ technology }) {
  return (
    <article className="relative flex h-full flex-col gap-3 rounded-[var(--radius)] border border-border bg-surface p-4 transition-colors focus-within:border-primary hover:border-primary">
      <div className="flex items-start gap-3">
        <TechMark name={technology.name} />
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-semibold leading-tight">
            <Link href={`/technologies/${technology.slug}`} className="after:absolute after:inset-0 after:rounded-[var(--radius)] focus-visible:outline-none">
              {technology.name}
            </Link>
          </h2>
          <p className="mt-1 text-xs text-role">{technology.roles.map((role) => role.label).join(" · ")}</p>
        </div>
      </div>
      <p className="flex-1 text-sm leading-6 text-muted-foreground">{technology.summary}</p>
      <div className="flex items-center justify-between gap-2">
        <span className="rounded-full bg-surface-raised px-2.5 py-0.5 text-xs text-muted-foreground">{technology.difficultyLabel}</span>
        <CompareToggle slug={technology.slug} name={technology.name} />
      </div>
    </article>
  );
}
