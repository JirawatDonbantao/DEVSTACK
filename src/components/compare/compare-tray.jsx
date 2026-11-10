"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MAX_COMPARE, compareHref, useCompareSelection } from "./compare-store";

// Floating bar that appears once at least one tool is picked with "+ Compare".
export function CompareTray() {
  const pathname = usePathname();
  const { items, remove, clear } = useCompareSelection();
  if (items.length === 0 || pathname.startsWith("/compare")) return null;
  const ready = items.length >= 2;

  return (
    <div role="region" aria-label="Compare selection" className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/95 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] pt-3 shadow-[0_-8px_24px_rgb(0_0_0/0.12)] backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 sm:gap-3">
        <p className="text-sm font-semibold">Compare <span className="font-normal text-muted-foreground">{items.length}/{MAX_COMPARE}</span></p>
        <ul className="flex min-w-0 flex-1 flex-wrap gap-2">
          {items.map((item) => (
            <li key={item.slug} className="inline-flex items-center gap-1 rounded-md bg-surface-raised py-1 pl-2.5 pr-1 text-sm">
              {item.name}
              <button type="button" onClick={() => remove(item.slug)} className="inline-flex size-7 items-center justify-center rounded text-muted-foreground hover:text-foreground" aria-label={`Remove ${item.name} from compare`}>
                <X className="size-3.5" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={clear}>Clear</Button>
          {ready
            ? <Button asChild size="sm"><Link href={compareHref(items.map((item) => item.slug))}>Compare {items.length} tools</Link></Button>
            : <span className="text-xs text-muted-foreground">Pick one more to compare</span>}
        </div>
      </div>
    </div>
  );
}
