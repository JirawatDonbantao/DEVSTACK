"use client";

import { Drawer as DrawerPrimitive } from "vaul";
import { cn } from "@/lib/utils";

export function Drawer(props) {
  return <DrawerPrimitive.Root autoFocus {...props} />;
}
export const DrawerTrigger = DrawerPrimitive.Trigger;
export const DrawerClose = DrawerPrimitive.Close;
export function DrawerContent({ className, children, title, description, ...props }) {
  return (
    <DrawerPrimitive.Portal>
      <DrawerPrimitive.Overlay className="fixed inset-0 z-50 bg-black/45" />
      <DrawerPrimitive.Content
        className={cn("fixed inset-x-0 bottom-0 z-50 max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain rounded-t-[var(--radius)] border border-border bg-surface p-6", className)}
        {...props}
      >
        <div aria-hidden="true" className="mx-auto mb-5 h-1.5 w-12 rounded-full bg-border" />
        <DrawerPrimitive.Title className="text-lg font-semibold">{title}</DrawerPrimitive.Title>
        {description ? <DrawerPrimitive.Description className="mt-1 text-sm text-muted-foreground">{description}</DrawerPrimitive.Description> : null}
        <div className="mt-5">{children}</div>
      </DrawerPrimitive.Content>
    </DrawerPrimitive.Portal>
  );
}
