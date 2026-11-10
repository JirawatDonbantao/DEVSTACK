import { starterStacks, type StarterStack } from "@/data/starter-stacks";
import { getTechnology, type PublicTechnology } from "@/lib/technologies";

export type ResolvedStack = Omit<StarterStack, "tools"> & {
  tools: (StarterStack["tools"][number] & { technology: PublicTechnology })[];
};

function resolve(stack: StarterStack): ResolvedStack {
  return {
    ...stack,
    tools: stack.tools.map((tool) => {
      const technology = getTechnology(tool.slug);
      if (!technology) throw new Error(`Stack ${stack.slug} uses unknown tool ${tool.slug}`);
      return { ...tool, technology };
    }),
  };
}

const resolved = starterStacks.map(resolve);

export function listStarterStacks(): readonly ResolvedStack[] {
  return resolved;
}

export function getStarterStack(slug: string) {
  return resolved.find((stack) => stack.slug === slug);
}

export function getStacksUsing(technologySlug: string) {
  return resolved.filter((stack) => stack.tools.some((tool) => tool.slug === technologySlug));
}
