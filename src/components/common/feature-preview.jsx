import { CircleCheck, Construction } from "lucide-react";
import { PageIntro } from "@/components/common/page-intro";

export function FeaturePreview({ eyebrow, title, description, readyItems }) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <PageIntro eyebrow={eyebrow} title={title} description={description} />
      <div className="mt-8 grid gap-4 md:grid-cols-[1.25fr_0.75fr]">
        <section className="rounded-[var(--radius)] border border-border bg-surface p-6"><span className="flex size-10 items-center justify-center rounded-lg bg-accent text-accent-foreground"><Construction className="size-5" aria-hidden="true" /></span><h2 className="mt-5 text-lg font-semibold">The foundation is ready</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">This route is connected to the shared application shell. Its working feature will be added in the next product phase without rebuilding navigation, theme, or accessibility foundations.</p></section>
        <aside className="rounded-[var(--radius)] border border-border bg-surface-raised p-6"><h2 className="text-sm font-semibold">Ready now</h2><ul className="mt-4 space-y-3">{readyItems.map((item) => <li key={item} className="flex gap-2 text-sm text-muted-foreground"><CircleCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" /><span>{item}</span></li>)}</ul></aside>
      </div>
    </div>
  );
}
