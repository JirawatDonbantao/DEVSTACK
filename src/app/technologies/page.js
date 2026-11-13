import { Suspense } from "react";
import Form from "next/form";
import Link from "next/link";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RememberListUrl } from "@/components/technology/remember-list-url";
import { TechnologyCard } from "@/components/technology/technology-card";
import { exploreRoles } from "@/lib/explore-roles";
import { MAX_QUERY_LENGTH, exploreHref, parseExploreQuery, searchTechnologies, sortOptions } from "@/lib/explore-query";
import { listTechnologies } from "@/lib/technologies";
import { cn } from "@/lib/utils";

export const metadata = {
  title: "Explore tools — DEVSTACK",
  description: "Search and filter web development tools by the job they do.",
};

function Chip({ href, active, children }) {
  return (
    <Link href={href} aria-current={active ? "true" : undefined} scroll={false}
      className={cn("inline-flex min-h-9 shrink-0 items-center rounded-full border px-3.5 text-sm transition-colors",
        active ? "border-primary bg-accent font-semibold text-accent-foreground" : "border-border text-muted-foreground hover:border-primary hover:text-foreground")}>
      {children}
    </Link>
  );
}

// Server Component: reads the URL, filters on the server and sends finished HTML.
// Only the Compare buttons and the "remember this list" helper run in the browser.
export default async function TechnologiesPage({ searchParams }) {
  const params = await searchParams;
  const query = parseExploreQuery(params);
  const all = listTechnologies();
  const results = searchTechnologies(all, query);
  const hasFilters = Boolean(query.role);

  // key: rebuild the content when the URL changes, so a machine-translated page never keeps stale text.
  return (
    <div key={JSON.stringify(params)} className="mx-auto w-full max-w-6xl px-5 pb-28 pt-10 sm:px-8">
      <Suspense fallback={null}><RememberListUrl /></Suspense>
      <h1 className="text-3xl font-bold tracking-[-0.02em] sm:text-4xl">Find the right tool</h1>
      <p className="mt-2 text-muted-foreground">{all.length} tools · Browse by the job they do.</p>

      <Form action="/technologies" className="mt-6 flex max-w-2xl flex-col gap-2 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label htmlFor="explore-q" className="mb-1.5 block text-sm font-medium">Search tools</label>
          <input key={query.q} id="explore-q" name="q" type="search" defaultValue={query.q} placeholder="Name, role or keyword"
            aria-invalid={query.queryTooLong || undefined} aria-describedby={query.queryTooLong ? "q-error" : undefined}
            className="h-12 w-full rounded-[var(--radius)] border border-border bg-surface px-4 text-base outline-none placeholder:text-muted-foreground focus:border-primary" />
        </div>
        {query.role ? <input type="hidden" name="role" value={query.role} /> : null}
        {query.sort !== "az" ? <input type="hidden" name="sort" value={query.sort} /> : null}
        <Button type="submit" size="lg" className="h-12"><Search className="size-4" aria-hidden="true" />Search</Button>
      </Form>
      {query.queryTooLong ? <p id="q-error" className="mt-2 text-sm text-danger">Search is too long. Shorten it to {MAX_QUERY_LENGTH} characters and try again.</p> : null}
      {query.notices.map((notice) => <p key={notice} className="mt-3 rounded-md bg-warning-surface px-3 py-2 text-sm text-warning">{notice}</p>)}

      <nav aria-label="Filter by role" className="-mx-5 mt-6 overflow-x-auto px-5 sm:mx-0 sm:px-0">
        <div className="flex gap-2 pb-1 sm:flex-wrap">
          <Chip href={exploreHref({ q: query.q, sort: query.sort })} active={!query.role}>All roles</Chip>
          {exploreRoles.map((role) => <Chip key={role.id} href={exploreHref({ q: query.q, role: role.id, sort: query.sort })} active={query.role === role.id}>{role.label}</Chip>)}
        </div>
      </nav>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <p role="status" key={results.length} className="text-sm font-medium">{results.length === 1 ? "1 tool" : `${results.length} tools`}</p>
          {results.length > 0 && query.q ? <Link href={exploreHref({ role: query.role, sort: query.sort })} scroll={false} className="inline-flex min-h-9 items-center text-sm text-primary hover:underline">Clear search</Link> : null}
          {results.length > 0 && hasFilters ? <Link href={exploreHref({ q: query.q, sort: query.sort })} scroll={false} className="inline-flex min-h-9 items-center text-sm text-primary hover:underline">Clear filters</Link> : null}
        </div>
        <div className="flex items-center gap-1 text-sm" role="group" aria-label="Sort">
          <span className="mr-1 text-muted-foreground">Sort:</span>
          {sortOptions.map((option) => (
            <Link key={option.id} href={exploreHref({ ...query, sort: option.id })} scroll={false} aria-current={query.sort === option.id ? "true" : undefined}
              className={cn("rounded-md px-2.5 py-1.5", query.sort === option.id ? "bg-surface-raised font-semibold text-foreground" : "text-muted-foreground hover:text-foreground")}>
              {option.label}
            </Link>
          ))}
        </div>
      </div>

      {results.length > 0 ? (
        <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((technology) => <li key={technology.slug}><TechnologyCard technology={technology} /></li>)}
        </ul>
      ) : (
        <section className="mt-8 rounded-[var(--radius)] border border-dashed border-border px-5 py-12 text-center">
          <h2 className="text-lg font-semibold">No tools match your search.</h2>
          <p className="mt-2 text-sm text-muted-foreground">Try another keyword or change the role filter.</p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {query.q ? <Button asChild variant="secondary"><Link href={exploreHref({ role: query.role, sort: query.sort })}>Clear search</Link></Button> : null}
            {hasFilters ? <Button asChild variant="secondary"><Link href={exploreHref({ q: query.q, sort: query.sort })}>Clear filters</Link></Button> : null}
            {query.q && hasFilters ? <Button asChild><Link href="/technologies">Clear search and filters</Link></Button> : null}
          </div>
        </section>
      )}
    </div>
  );
}
