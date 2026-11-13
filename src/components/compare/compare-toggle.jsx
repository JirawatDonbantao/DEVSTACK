"use client";

import { Check, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCompareSelection } from "./compare-store";

export function CompareToggle({ slug, name, className }) {
  const { has, isFull, toggle } = useCompareSelection();
  const selected = has(slug);
  const disabled = !selected && isFull;
  return (
    <button
      type="button"
      onClick={() => toggle({ slug, name })}
      disabled={disabled}
      aria-pressed={selected}
      title={disabled ? "You can compare up to 3 tools" : undefined}
      className={cn(
        "relative z-10 inline-flex min-h-9 items-center gap-1.5 rounded-md border px-2.5 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50",
        selected ? "border-primary bg-accent text-accent-foreground" : "border-border text-muted-foreground hover:border-primary hover:text-foreground",
        className,
      )}
    >
      {selected ? <Check className="size-3.5" aria-hidden="true" /> : <Plus className="size-3.5" aria-hidden="true" />}
      {/* key: replace the label element instead of editing its text, so translated pages update too */}
      <span key={selected ? "added" : "add"}>{selected ? "Added" : "Compare"}</span>
      <span className="sr-only"> {name}</span>
    </button>
  );
}
