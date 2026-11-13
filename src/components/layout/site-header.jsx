"use client";

import Link from "next/link";
import { Bookmark, Boxes, GitCompareArrows, Layers3, Menu, Puzzle, Route, Sparkles } from "lucide-react";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "@/components/common/theme-toggle";
import { useSaved } from "@/components/saved/saved-store";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

// Only destinations that work. Add Learn back when learning paths ship.
const navigation = [
  { href: "/technologies", label: "Explore", icon: Boxes },
  { href: "/stacks", label: "Stacks", icon: Layers3 },
  { href: "/compare", label: "Compare", icon: GitCompareArrows },
  { href: "/builder", label: "Builder", icon: Puzzle },
  { href: "/recommend", label: "Help me choose", icon: Sparkles },
];

function isActive(pathname, href) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function Brand() {
  return (
    <Link href="/" className="inline-flex items-center gap-2.5 font-semibold tracking-[-0.02em]" aria-label="DEVSTACK home">
      <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground"><Route className="size-4" aria-hidden="true" /></span>
      <span>DEVSTACK</span>
    </Link>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const { count } = useSaved();
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-5 sm:px-8">
        <Brand />
        <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
          {navigation.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined}
                className={cn("rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground", active && "text-foreground")}>
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <Link href="/favorites" aria-label={count > 0 ? `Saved (${count})` : "Saved"} aria-current={isActive(pathname, "/favorites") ? "page" : undefined}
            className="relative inline-flex size-10 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground">
            <Bookmark className="size-4" aria-hidden="true" />
            {count > 0 ? <span key={count} aria-hidden="true" className="absolute right-1 top-1 min-w-4 rounded-full bg-primary px-1 text-center text-[10px] font-semibold leading-4 text-primary-foreground">{count}</span> : null}
          </Link>
          <ThemeToggle />
          <Dialog>
            <DialogTrigger asChild><Button variant="ghost" size="icon" className="md:hidden" aria-label="Open navigation menu"><Menu className="size-5" aria-hidden="true" /></Button></DialogTrigger>
            <DialogContent title="Navigation menu" description="Explore DEVSTACK" className="top-4 translate-y-0 sm:max-w-sm">
              <nav aria-label="Mobile navigation" className="grid gap-1">
                {navigation.map((item) => {
                  const Icon = item.icon;
                  return (
                    <DialogClose asChild key={item.href}>
                      <Link href={item.href} aria-current={isActive(pathname, item.href) ? "page" : undefined} className="flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium hover:bg-muted">
                        <Icon className="size-4 text-muted-foreground" aria-hidden="true" />{item.label}
                      </Link>
                    </DialogClose>
                  );
                })}
              </nav>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </header>
  );
}
