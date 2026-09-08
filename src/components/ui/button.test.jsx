import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "@/components/ui/button";

describe("Button", () => {
  it("uses a native button and handles keyboard activation", async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Choose stack</Button>);

    const button = screen.getByRole("button", { name: "Choose stack" });
    button.focus();
    await userEvent.keyboard("{Enter}");

    expect(onClick).toHaveBeenCalledOnce();
    expect(button).toHaveAttribute("type", "button");
  });
});
