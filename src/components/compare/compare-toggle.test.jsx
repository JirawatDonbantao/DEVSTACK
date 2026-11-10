import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CompareToggle } from "@/components/compare/compare-toggle";
import { CompareTray } from "@/components/compare/compare-tray";

vi.mock("next/navigation", () => ({ usePathname: () => "/technologies" }));

const tools = [["react", "React"], ["vue", "Vue"], ["svelte", "Svelte"], ["angular", "Angular"]];

describe("compare selection", () => {
  beforeEach(() => window.sessionStorage.clear());

  it("adds tools, shows the tray, and stops at three", async () => {
    render(<>{tools.map(([slug, name]) => <CompareToggle key={slug} slug={slug} name={name} />)}<CompareTray /></>);
    const buttons = screen.getAllByRole("button", { name: /compare/i });

    await userEvent.click(buttons[0]);
    expect(screen.getByRole("region", { name: "Compare selection" })).toHaveTextContent("React");
    expect(screen.getByText("Pick one more to compare")).toBeInTheDocument();

    await userEvent.click(buttons[1]);
    await userEvent.click(buttons[2]);
    expect(screen.getByRole("link", { name: "Compare 3 tools" })).toHaveAttribute("href", "/compare?items=react,vue,svelte");
    expect(buttons[3]).toBeDisabled();

    await userEvent.click(screen.getByRole("button", { name: "Remove Vue from compare" }));
    expect(buttons[3]).toBeEnabled();
    expect(JSON.parse(window.sessionStorage.getItem("devstack:compare")).map((item) => item.slug)).toEqual(["react", "svelte"]);
  });

  it("ignores a corrupted stored value instead of crashing", () => {
    window.sessionStorage.setItem("devstack:compare", "{not json");
    render(<CompareTray />);
    expect(screen.queryByRole("region", { name: "Compare selection" })).not.toBeInTheDocument();
  });
});
