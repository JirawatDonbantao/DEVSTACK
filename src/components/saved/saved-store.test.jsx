import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { SaveButton } from "@/components/saved/save-button";
import { SavedList } from "@/components/saved/saved-list";
import { parseSaved } from "@/components/saved/saved-store";

const tools = [{ slug: "react", name: "React", summary: "UI library", roles: "Browser UI" }, { slug: "vue", name: "Vue", summary: "UI framework", roles: "Browser UI" }];
const stacks = [{ slug: "portfolio-site", name: "Portfolio or blog", tagline: "Static content site", tools: "Astro" }];

describe("parseSaved", () => {
  it("drops broken, duplicate and unknown-shaped entries", () => {
    expect(parseSaved("{oops")).toEqual({ tools: [], stacks: [] });
    expect(parseSaved(null)).toEqual({ tools: [], stacks: [] });
    expect(parseSaved(JSON.stringify({ tools: [{ slug: "a", name: "A" }, { slug: "a", name: "A" }, { slug: 1 }], stacks: "x" })))
      .toEqual({ tools: [{ slug: "a", name: "A" }], stacks: [] });
  });
});

describe("saving", () => {
  beforeEach(() => window.localStorage.clear());

  it("saves and lists tools and stacks, offers compare, and removes them", async () => {
    render(<>
      <SaveButton kind="tools" slug="react" name="React" />
      <SaveButton kind="tools" slug="vue" name="Vue" />
      <SaveButton kind="stacks" slug="portfolio-site" name="Portfolio or blog" />
      <SavedList tools={tools} stacks={stacks} />
    </>);
    expect(screen.getByText("Nothing saved yet.")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Save React" }));
    await userEvent.click(screen.getByRole("button", { name: "Save Vue" }));
    await userEvent.click(screen.getByRole("button", { name: "Save Portfolio or blog" }));
    expect(screen.getByRole("heading", { name: "Tools (2)" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Compare these" })).toHaveAttribute("href", "/compare?items=react,vue");
    expect(JSON.parse(window.localStorage.getItem("devstack:saved:v1")).stacks).toEqual([{ slug: "portfolio-site", name: "Portfolio or blog" }]);

    await userEvent.click(screen.getByRole("button", { name: "Remove React from saved" }));
    expect(screen.getByRole("heading", { name: "Tools (1)" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Save React" })).toHaveAttribute("aria-pressed", "false");
  });
});
