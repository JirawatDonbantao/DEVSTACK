import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p className="text-sm text-muted-foreground"><span className="font-semibold text-foreground">DEVSTACK</span> / Understand before you choose.</p>
        <nav aria-label="Footer navigation"><Link href="/about" className="text-sm text-muted-foreground hover:text-foreground">About</Link></nav>
      </div>
    </footer>
  );
}
