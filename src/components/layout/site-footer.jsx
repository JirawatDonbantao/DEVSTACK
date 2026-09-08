import Link from "next/link";

const links = [{ href: "/about", label: "About" }, { href: "/technologies", label: "Technologies" }, { href: "/learning-paths", label: "Learning paths" }];

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border bg-surface">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div><p className="text-sm font-semibold">DEVSTACK</p><p className="mt-1 text-sm text-muted-foreground">Discover, compare, and build with context.</p></div>
        <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-5 gap-y-2">{links.map((link) => <Link key={link.href} href={link.href} className="text-sm text-muted-foreground hover:text-foreground">{link.label}</Link>)}</nav>
      </div>
    </footer>
  );
}
