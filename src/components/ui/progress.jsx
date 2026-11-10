"use client";

import * as ProgressPrimitive from "@radix-ui/react-progress";
import { cn } from "@/lib/utils";

export function Progress({ className, value = null, max = 100, ...props }) {
  const safeMax = Number.isFinite(max) && max > 0 ? max : 100;
  const safeValue = Number.isFinite(value) ? Math.max(0, Math.min(safeMax, value)) : null;
  const percentage = safeValue === null ? null : (safeValue / safeMax) * 100;

  return (
    <ProgressPrimitive.Root className={cn("relative h-2 w-full overflow-hidden rounded-full bg-muted", className)} value={safeValue} max={safeMax} {...props}>
      <ProgressPrimitive.Indicator
        className={cn("h-full bg-primary transition-transform", percentage === null && "w-1/3 animate-pulse")}
        style={percentage === null ? undefined : { transform: `translateX(-${100 - percentage}%)` }}
      />
    </ProgressPrimitive.Root>
  );
}
