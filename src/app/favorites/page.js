import { SavedList } from "@/components/saved/saved-list";
import { listStarterStacks } from "@/lib/starter-stacks";
import { listTechnologies } from "@/lib/technologies";

export const metadata = {
  title: "Saved — DEVSTACK",
  description: "Tools and starter stacks you saved in this browser.",
};

// The saved list itself lives in the browser (localStorage), so the server sends the current tool and
// stack data and the client component picks out the saved ones.
export default function SavedPage() {
  const tools = listTechnologies().map((t) => ({ slug: t.slug, name: t.name, summary: t.summary, roles: t.roles.map((role) => role.label).join(" · ") }));
  const stacks = listStarterStacks().map((s) => ({ slug: s.slug, name: s.name, tagline: s.tagline, tools: s.tools.map((tool) => tool.technology.name).join(", ") }));
  return (
    <div className="mx-auto w-full max-w-5xl px-5 pb-20 pt-10 sm:px-8">
      <h1 className="text-3xl font-bold tracking-[-0.02em] sm:text-4xl">Saved</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">Tools and starter stacks you saved. They are kept in this browser only, with no account.</p>
      <SavedList tools={tools} stacks={stacks} />
    </div>
  );
}
