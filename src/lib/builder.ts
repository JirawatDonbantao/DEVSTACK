import { compatibilityNotes, type CompatibilityStatus } from "@/data/compatibility";
import { getTechnology, listTechnologies, type PublicTechnology } from "@/lib/technologies";
import type { TechnologyCategory } from "@/types/domain";

// Stack Builder: one tool per slot, then every pair is looked up in data/compatibility.ts.
// A pair with no note is reported as unknown — never assumed to work.

export const builderSlots = [
  { id: "frontend", label: "Browser UI", hint: "What people see and click.", categories: ["frontend", "fullstack"] },
  { id: "backend", label: "Server", hint: "Handles requests and business rules.", categories: ["backend", "fullstack"] },
  { id: "database", label: "Database", hint: "Where your data is stored.", categories: ["database"] },
  { id: "orm", label: "Data access (ORM)", hint: "Lets your code read and write the database.", categories: ["orm"] },
  { id: "ui", label: "UI styling", hint: "How the pages look.", categories: ["ui"] },
  { id: "hosting", label: "Hosting", hint: "Puts the app online.", categories: ["hosting", "cloud", "devops"] },
] as const satisfies readonly { id: string; label: string; hint: string; categories: readonly TechnologyCategory[] }[];

export type SlotId = (typeof builderSlots)[number]["id"];
export type BuilderSelection = Partial<Record<SlotId, PublicTechnology>>;

export function optionsForSlot(slotId: SlotId): PublicTechnology[] {
  const slot = builderSlots.find((item) => item.id === slotId)!;
  const categories = slot.categories as readonly TechnologyCategory[];
  return listTechnologies().filter((technology) => categories.includes(technology.category));
}

export function parseBuilder(params: Record<string, string | string[] | undefined>) {
  const selection: BuilderSelection = {};
  const notices: string[] = [];
  for (const slot of builderSlots) {
    const raw = params[slot.id];
    const value = Array.isArray(raw) ? raw[0] : raw;
    if (!value) continue;
    const technology = getTechnology(value);
    if (technology && (slot.categories as readonly TechnologyCategory[]).includes(technology.category)) selection[slot.id] = technology;
    else notices.push(`“${value.slice(0, 40)}” can’t be used as ${slot.label}, so that choice was cleared.`);
  }
  return { selection, notices };
}

export function builderHref(selection: Partial<Record<SlotId, string>>) {
  const params = new URLSearchParams();
  for (const slot of builderSlots) {
    const slug = selection[slot.id];
    if (slug) params.set(slot.id, slug);
  }
  const search = params.toString();
  return search ? `/builder?${search}` : "/builder";
}

export function findCompatibility(left: string, right: string) {
  return compatibilityNotes.find((note) => (note.a === left && note.b === right) || (note.a === right && note.b === left));
}

export type PairResult = { left: PublicTechnology; right: PublicTechnology; status: CompatibilityStatus; note: string };
const statusOrder: Record<CompatibilityStatus, number> = { conflict: 0, setup: 1, works: 2 };

// Parts of an app that talk to each other directly. Pairs outside this list (e.g. UI styling + database)
// are only shown when a note exists; they are not reported as "not checked".
const connectedSlots = new Set(["frontend+backend", "frontend+ui", "frontend+hosting", "backend+database", "backend+orm", "backend+hosting", "database+orm", "database+hosting"]);

function slotsOf(technology: PublicTechnology, selection: BuilderSelection): SlotId[] {
  const slots = builderSlots.filter((slot) => selection[slot.id]?.slug === technology.slug).map((slot) => slot.id as SlotId);
  // A full-stack framework picked as Browser UI also does the server's job.
  if (technology.category === "fullstack" && !slots.includes("backend") && !selection.backend) slots.push("backend");
  return slots;
}

function connected(left: SlotId[], right: SlotId[]) {
  return left.some((a) => right.some((b) => connectedSlots.has(`${a}+${b}`) || connectedSlots.has(`${b}+${a}`)));
}

export function checkStack(selection: BuilderSelection) {
  const tools: PublicTechnology[] = [];
  for (const slot of builderSlots) {
    const technology = selection[slot.id];
    if (technology && !tools.some((tool) => tool.slug === technology.slug)) tools.push(technology);
  }

  const known: PairResult[] = [];
  const unknown: [PublicTechnology, PublicTechnology][] = [];
  for (let i = 0; i < tools.length; i += 1) {
    for (let j = i + 1; j < tools.length; j += 1) {
      const found = findCompatibility(tools[i].slug, tools[j].slug);
      if (found) known.push({ left: tools[i], right: tools[j], status: found.status, note: found.note });
      else if (connected(slotsOf(tools[i], selection), slotsOf(tools[j], selection))) unknown.push([tools[i], tools[j]]);
    }
  }
  known.sort((a, b) => statusOrder[a.status] - statusOrder[b.status]);

  const tips: string[] = [];
  const frontend = selection.frontend;
  if (frontend?.category === "fullstack" && !selection.backend) tips.push(`${frontend.name} also runs server code, so a separate server is optional.`);
  if (selection.backend && selection.frontend && selection.backend.slug !== selection.frontend.slug && selection.backend.category === "fullstack" && selection.frontend.category === "fullstack")
    tips.push("You picked two full-stack frameworks. Most projects need only one.");
  if (selection.orm && !selection.database) tips.push("A data access library needs a database to connect to.");
  if (selection.backend?.slug === "django" && selection.orm) tips.push("Django already includes its own ORM.");

  return { tools, known, unknown, tips };
}

/** Puts each tool of a starter stack into the first free slot that fits it (languages have no slot). */
export function builderHrefForTools(slugs: readonly string[]) {
  const chosen: Partial<Record<SlotId, string>> = {};
  for (const slug of slugs) {
    const technology = getTechnology(slug);
    if (!technology) continue;
    const slot = builderSlots.find((item) => !chosen[item.id] && (item.categories as readonly TechnologyCategory[]).includes(technology.category));
    if (slot) chosen[slot.id] = slug;
  }
  return builderHref(chosen);
}
