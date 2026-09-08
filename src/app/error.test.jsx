import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { RouteError } from "@/components/common/route-error";

describe("route error boundary", () => {
  it("presents a page heading and retries the failed route segment", async () => {
    const retry = vi.fn();

    render(<RouteError retry={retry} />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Something interrupted this page",
      }),
    ).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(retry).toHaveBeenCalledOnce();
  });
});
