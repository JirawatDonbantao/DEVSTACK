"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MAX_COMPARE, compareHref, useCompareSelection } from "./compare-store";

// Floating bar that appears once at least one tool is picked with "+ Compare".
// A spacer of the same height sits in the page flow so the bar never covers the footer.
export function CompareTray() {
  const pathname = usePathname();
  const { items, remove, clear } = useCompareSelection();
  const barRef = useRef(null);
  const [height, setHeight] = useState(0);
  const visible = items.length > 0 && !pathname.startsWith("/compare");

  useEffect(() => {
    const bar = barRef.current;
    if (!visible || !bar) return undefined;
    if (typeof ResizeObserver === "undefined") {
      setHeight(bar.offsetHeight);
      return undefined;
    }
    const observer = new ResizeObserver(() => setHeight(bar.offsetHeight));
    observer.observe(bar);
    return () => observer.disconnect();
  }, [visible]);

  if (!visible) return null;
  const ready = items.length >= 2;

  return (
    <>
      <div aria-hidden="true" style={{ height }} />
      <div ref={barRef} role="region" aria-label="Compare selection"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/95 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] pt-3 shadow-[0_-8px_24px_rgb(0_0_0/0.12)] backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <p className="shrink-0 text-sm font-semibold">Compare <span key={items.length} className="font-normal text-muted-foreground">{items.length}/{MAX_COMPARE}</span></p>
            <ul className="flex min-w-0 gap-2 overflow-x-auto">
              {items.map((item) => (
                <li key={item.slug} className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md bg-surface-raised py-1 pl-2.5 pr-1 text-sm">
                  {item.name}
                  <button type="button" onClick={() => remove(item.slug)} className="inline-flex size-7 items-center justify-center rounded text-muted-foreground hover:text-foreground" aria-label={`Remove ${item.name} from compare`}>
                    <X className="size-3.5" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex items-center justify-between gap-2 sm:justify-end">
            <Button variant="ghost" size="sm" onClick={clear}>Clear</Button>
            {ready
              ? <Button asChild size="sm"><Link key={items.length} href={compareHref(items.map((item) => item.slug))}>Compare {items.length} tools</Link></Button>
              : <span className="text-xs text-muted-foreground">Pick one more to compare</span>}
          </div>
        </div>
      </div>
    </>
  );
}
