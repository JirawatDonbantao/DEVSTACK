"use client";

import Link from "next/link";
import { BookOpen, Boxes, GitCompareArrows, Heart, Layers3, Menu, Route, Sparkles } from "lucide-react";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "@/components/common/theme-toggle";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

const navigation = [
  { href: "/technologies", label: "Explore", icon: Boxes },
  { href: "/stacks", label: "Stacks", icon: Layers3 },
  { href: "/compare", label: "Compare", icon: GitCompareArrows },
  { href: "/learning-paths", label: "Learn", icon: BookOpen },
];

function Brand() {
  return <Link href="/" className="inline-flex items-center gap-2.5 font-semibold tracking-[-0.02em]" aria-label="DEVSTACK home"><span className="flex size-8 items-center justify-center rounded-lg bg-foreground text-background"><Route className="size-4" aria-hidden="true" /></span><span>DEVSTACK</span></Link>;
}

export function SiteHeader() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-5 px-4 sm:px-6 lg:px-8">
        <Brand />
        <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
          {navigation.map((item) => <Link key={item.href} href={item.href} aria-current={pathname.startsWith(item.href) ? "page" : undefined} className={cn("rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground", pathname.startsWith(item.href) && "bg-muted text-foreground")}>{item.label}</Link>)}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <Button asChild variant="ghost" size="icon"><Link href="/favorites" aria-label="View favorites"><Heart className="size-4" aria-hidden="true" /></Link></Button>
          <ThemeToggle />
          <Button asChild size="sm" className="hidden sm:inline-flex"><Link href="/recommend"><Sparkles className="size-4" aria-hidden="true" />Find my stack</Link></Button>
          <Dialog>
            <DialogTrigger asChild><Button variant="ghost" size="icon" className="md:hidden" aria-label="Open navigation menu"><Menu className="size-5" aria-hidden="true" /></Button></DialogTrigger>
            <DialogContent title="Navigation menu" description="Explore DEVSTACK" className="top-4 translate-y-0 sm:max-w-sm">
              <nav aria-label="Mobile navigation" className="grid gap-1">{navigation.map((item) => { const Icon = item.icon; return <DialogClose asChild key={item.href}><Link href={item.href} className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium hover:bg-muted"><Icon className="size-4 text-muted-foreground" aria-hidden="true" />{item.label}</Link></DialogClose>; })}<DialogClose asChild><Link href="/builder" className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium hover:bg-muted"><Route className="size-4 text-muted-foreground" aria-hidden="true" />Build a stack</Link></DialogClose><DialogClose asChild><Link href="/recommend" className="mt-2 flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground"><Sparkles className="size-4" aria-hidden="true" />Find my stack</Link></DialogClose></nav>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </header>
  );
}
