import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Progress } from "@/components/ui/progress";

describe("Progress", () => {
  it("keeps the announced range and visual percentage consistent for a custom maximum", () => {
    render(<Progress aria-label="Learning progress" value={5} max={10} />);
    const progress = screen.getByRole("progressbar", { name: "Learning progress" });
    expect(progress).toHaveAttribute("aria-valuenow", "5");
    expect(progress).toHaveAttribute("aria-valuemax", "10");
    expect(progress).toHaveAttribute("aria-valuetext", "50%");
    expect(progress.firstChild).toHaveStyle({ transform: "translateX(-50%)" });
  });

  it.each([null, undefined, NaN, Infinity])("represents unknown progress (%s) without announcing zero", (value) => {
    render(<Progress aria-label="Loading catalog" value={value} />);
    const progress = screen.getByRole("progressbar", { name: "Loading catalog" });
    expect(progress).toHaveAttribute("data-state", "indeterminate");
    expect(progress).not.toHaveAttribute("aria-valuenow");
    expect(progress).not.toHaveAttribute("aria-valuetext");
  });

  it.each([[-3, 0], [15, 10]])("clamps %s to the declared range", (value, expected) => {
    render(<Progress aria-label="Steps completed" value={value} max={10} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", String(expected));
  });

  it.each([0, -1, NaN, Infinity])("uses a finite default maximum for invalid max %s", (max) => {
    render(<Progress aria-label="Steps completed" value={25} max={max} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuemax", "100");
    expect(screen.getByRole("progressbar").firstChild).toHaveStyle({ transform: "translateX(-75%)" });
  });
});
