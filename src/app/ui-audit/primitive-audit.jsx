"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerClose, DrawerContent, DrawerTrigger } from "@/components/ui/drawer";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

export function PrimitiveAudit() {
  const rootRef = useRef(null);
  useEffect(() => {
    rootRef.current.dataset.hydrated = "true";
  }, []);

  return (
    <div ref={rootRef} data-testid="primitive-audit" className="mx-auto w-full max-w-3xl space-y-8 px-4 py-10">
      <h1 className="text-3xl font-semibold">UI primitive audit</h1>
      <p className="text-muted-foreground">Internal keyboard and semantics fixture.</p>
      <section className="space-y-3" aria-labelledby="form-heading">
        <h2 id="form-heading" className="text-xl font-semibold">Form controls</h2>
        <form onSubmit={(event) => { event.preventDefault(); toast("Audit form submitted"); }}>
          <label htmlFor="audit-name">Project name</label>
          <Input id="audit-name" name="project" required aria-describedby="name-help" />
          <p id="name-help" className="text-sm text-muted-foreground">Use a descriptive name.</p>
          <label htmlFor="audit-disabled">Disabled input</label>
          <Input id="audit-disabled" disabled />
          <div className="mt-3 flex flex-wrap gap-3">
            <Button type="submit">Submit audit form</Button>
            <Button disabled>Disabled action</Button>
            <Button variant="danger">Danger action</Button>
            <Button asChild variant="secondary"><a href="#feedback-heading">Jump to feedback</a></Button>
          </div>
        </form>
        <label htmlFor="audit-select">Technology</label>
        <Select defaultValue="react">
          <SelectTrigger id="audit-select"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="react">React</SelectItem>
            <SelectItem value="unavailable" disabled>Unavailable technology</SelectItem>
            <SelectItem value="vue">Vue</SelectItem>
            {Array.from({ length: 30 }, (_, index) => <SelectItem key={index} value={`tool-${index}`}>Tool {index + 1}</SelectItem>)}
          </SelectContent>
        </Select>
      </section>
      <section className="space-y-3" aria-labelledby="navigation-heading">
        <h2 id="navigation-heading" className="text-xl font-semibold">Tabs and accordion</h2>
        <Tabs defaultValue="overview">
          <TabsList aria-label="Technology information">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="disabled" disabled>Unavailable</TabsTrigger>
            <TabsTrigger value="tradeoffs">Trade-offs</TabsTrigger>
          </TabsList>
          <TabsContent value="overview">Overview content</TabsContent>
          <TabsContent value="tradeoffs">Trade-off content</TabsContent>
        </Tabs>
        <Accordion type="single" collapsible>
          <AccordionItem value="details"><AccordionTrigger>Technology details</AccordionTrigger><AccordionContent>Technology details content</AccordionContent></AccordionItem>
          <AccordionItem value="resources"><AccordionTrigger>Official resources</AccordionTrigger><AccordionContent>Official resources content</AccordionContent></AccordionItem>
        </Accordion>
      </section>
      <section className="flex flex-wrap gap-3" aria-label="Overlays">
        <Dialog>
          <DialogTrigger asChild><Button>Open audit dialog</Button></DialogTrigger>
          <DialogContent title="Audit dialog" description="Check focus and dismissal.">
            <Button>First dialog action</Button>
            <Button variant="secondary">Last dialog action</Button>
          </DialogContent>
        </Dialog>
        <Dialog>
          <DialogTrigger asChild><Button variant="secondary">Open title-only dialog</Button></DialogTrigger>
          <DialogContent title="Title-only dialog"><p>A description is optional.</p></DialogContent>
        </Dialog>
      <Drawer>
        <DrawerTrigger asChild><Button>Open audit drawer</Button></DrawerTrigger>
        <DrawerContent title="Audit drawer" data-testid="audit-drawer">
          <Button>First drawer action</Button>
          {Array.from({ length: 16 }, (_, index) => <p className="my-4" key={index}>Drawer content row {index + 1}</p>)}
          <DrawerClose asChild><Button>Close audit drawer</Button></DrawerClose>
        </DrawerContent>
      </Drawer>
      </section>
      <section className="space-y-3" aria-labelledby="feedback-heading">
        <h2 id="feedback-heading" className="text-xl font-semibold">Feedback</h2>
        <TooltipProvider delayDuration={0}>
          <Tooltip>
            <TooltipTrigger asChild><Button variant="secondary">Scoring help</Button></TooltipTrigger>
            <TooltipContent>Scores depend on your project context.</TooltipContent>
          </Tooltip>
        </TooltipProvider>
        <p id="progress-label">Steps completed</p>
        <Progress aria-labelledby="progress-label" value={5} max={10} />
        <Progress aria-label="Catalog loading" value={null} />
        <div aria-busy="true" aria-label="Loading technology cards" data-testid="skeleton-region">
          <Skeleton className="h-12 w-full" />
        </div>
        <Button onClick={() => toast("Audit notification", { duration: Infinity, description: "Your changes are ready." })}>Show audit toast</Button>
      </section>
    </div>
  );
}
