import { describe, expect, it } from "vitest";
import { starterStacks } from "@/data/starter-stacks";
import { getStacksUsing, getStarterStack, listStarterStacks } from "@/lib/starter-stacks";

describe("starter stacks", () => {
  it("has six stacks with unique slugs whose tools all exist", () => {
    expect(listStarterStacks()).toHaveLength(6);
    expect(new Set(starterStacks.map((s) => s.slug)).size).toBe(6);
    for (const stack of listStarterStacks()) for (const tool of stack.tools) expect(tool.technology.slug).toBe(tool.slug);
  });

  it("gives every tool its own reason and never lists a tool twice in one stack", () => {
    for (const stack of starterStacks) {
      expect(new Set(stack.tools.map((t) => t.slug)).size, stack.slug).toBe(stack.tools.length);
      expect(new Set(stack.tools.map((t) => t.why)).size, stack.slug).toBe(stack.tools.length);
      expect(stack.beforeYouUse.length, stack.slug).toBeGreaterThan(0);
      expect(stack.tradeoffs.length, stack.slug).toBeGreaterThan(0);
    }
  });

  it("finds stacks by tool and handles unknown slugs", () => {
    expect(getStacksUsing("postgresql").map((s) => s.slug)).toEqual(["nextjs-fullstack", "node-rest-api", "java-spring-api"]);
    expect(getStacksUsing("vue")).toEqual([]);
    expect(getStarterStack("nope")).toBeUndefined();
  });
});
