import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { SiteHeader } from "@/components/layout/site-header";

vi.mock("next/navigation", () => ({ usePathname: () => "/technologies/react" }));
vi.mock("next-themes", () => ({ useTheme: () => ({ resolvedTheme: "light", setTheme: vi.fn() }) }));

describe("SiteHeader", () => {
  it("links only to v1 features and marks the current section", () => {
    render(<SiteHeader />);
    const nav = screen.getByRole("navigation", { name: "Primary navigation" });
    const labels = [...nav.querySelectorAll("a")].map((link) => link.textContent);
    expect(labels).toEqual(["Explore", "Stacks", "Compare", "Builder", "Help me choose"]);
    expect(screen.getAllByRole("link", { name: "Explore" })[0]).toHaveAttribute("aria-current", "page");
    expect(screen.queryByRole("link", { name: /find my stack|learn/i })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Saved" })).toHaveAttribute("href", "/favorites");
  });

  it("opens an accessible mobile menu", async () => {
    render(<SiteHeader />);
    await userEvent.click(screen.getByRole("button", { name: "Open navigation menu" }));
    const dialog = screen.getByRole("dialog", { name: "Navigation menu" });
    expect(dialog).toBeInTheDocument();
    expect(dialog.querySelectorAll("a")).toHaveLength(5);
  });
});
