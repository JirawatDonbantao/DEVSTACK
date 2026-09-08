"use client";

import * as TabsPrimitive from "@radix-ui/react-tabs";
import { cn } from "@/lib/utils";

export const Tabs = TabsPrimitive.Root;
export function TabsList({ className, ...props }) { return <TabsPrimitive.List className={cn("inline-flex h-10 items-center rounded-[calc(var(--radius)-0.125rem)] bg-muted p-1", className)} {...props} />; }
export function TabsTrigger({ className, ...props }) { return <TabsPrimitive.Trigger className={cn("rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground data-[state=active]:bg-surface data-[state=active]:text-foreground data-[state=active]:shadow-sm", className)} {...props} />; }
export function TabsContent({ className, ...props }) { return <TabsPrimitive.Content className={cn("mt-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", className)} {...props} />; }
