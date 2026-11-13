"use client";

import { Bookmark, BookmarkCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSaved } from "./saved-store";

/** kind: "tools" | "stacks" */
export function SaveButton({ kind, slug, name, className }) {
  const { has, toggle } = useSaved();
  const saved = has(kind, slug);
  return (
    <button type="button" onClick={() => toggle(kind, { slug, name })} aria-pressed={saved} aria-label={`Save ${name}`}
      className={cn("inline-flex min-h-11 items-center gap-1.5 rounded-md border px-3.5 text-sm font-semibold transition-colors",
        saved ? "border-primary bg-accent text-accent-foreground" : "border-border text-muted-foreground hover:border-primary hover:text-foreground", className)}>
      {saved ? <BookmarkCheck className="size-4" aria-hidden="true" /> : <Bookmark className="size-4" aria-hidden="true" />}
      {/* key: replace the label element instead of editing its text, so translated pages update too */}
      <span key={saved ? "saved" : "save"}>{saved ? "Saved" : "Save"}</span>
    </button>
  );
}
