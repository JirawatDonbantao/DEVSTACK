import { cn } from "@/lib/utils";

// A square tile with the tool's initials. Decorative: the name is always printed next to it.
export function TechMark({ name, size = "md", className }) {
  const words = name.replace(/[^A-Za-z0-9#+ ]/g, " ").trim().split(/\s+/);
  const initials = (words.length > 1 ? words[0][0] + words[1][0] : name.slice(0, 2)).toUpperCase();
  return (
    <span aria-hidden="true" className={cn(
      "flex shrink-0 items-center justify-center rounded-lg bg-surface-raised font-mono font-semibold text-role",
      size === "lg" ? "size-14 text-lg" : size === "sm" ? "size-8 text-[11px]" : "size-10 text-xs",
      className,
    )}>
      {initials}
    </span>
  );
}
