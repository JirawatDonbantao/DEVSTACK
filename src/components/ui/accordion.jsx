"use client";

import * as AccordionPrimitive from "@radix-ui/react-accordion";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export const Accordion = AccordionPrimitive.Root;
export function AccordionItem({ className, ...props }) { return <AccordionPrimitive.Item className={cn("border-b border-border", className)} {...props} />; }
export function AccordionTrigger({ className, children, ...props }) { return <AccordionPrimitive.Header><AccordionPrimitive.Trigger className={cn("group flex w-full items-center justify-between py-4 text-left text-sm font-semibold", className)} {...props}>{children}<ChevronDown className="size-4 text-muted-foreground transition-transform group-data-[state=open]:rotate-180" /></AccordionPrimitive.Trigger></AccordionPrimitive.Header>; }
export function AccordionContent({ className, children, ...props }) { return <AccordionPrimitive.Content className="overflow-hidden data-[state=closed]:animate-out data-[state=open]:animate-in" {...props}><div className={cn("pb-4 text-sm leading-6 text-muted-foreground", className)}>{children}</div></AccordionPrimitive.Content>; }
