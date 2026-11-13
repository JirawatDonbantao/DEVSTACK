import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AddToolPicker } from "@/components/compare/add-tool-picker";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

const options = [{ slug: "vue", name: "Vue", roles: "Browser UI" }, { slug: "svelte", name: "Svelte", roles: "Browser UI" }];

describe("AddToolPicker", () => {
  it("adds the first match on Enter, keeping existing tools", async () => {
    render(<AddToolPicker options={options} selected={["react"]} />);
    await userEvent.type(screen.getByLabelText("Add a tool"), "vu{Enter}");
    expect(push).toHaveBeenCalledWith("/compare?items=react,vue", { scroll: false });
  });

  it("closes suggestions on Escape and when focus leaves", async () => {
    render(<><AddToolPicker options={options} selected={[]} /><button type="button">Elsewhere</button></>);
    const input = screen.getByLabelText("Add a tool");
    await userEvent.type(input, "s");
    expect(screen.getByRole("button", { name: /Svelte/ })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Elsewhere" }));
    expect(screen.queryByRole("button", { name: /Svelte/ })).not.toBeInTheDocument();
    await userEvent.click(input);
    expect(screen.getByRole("button", { name: /Svelte/ })).toBeInTheDocument();
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("button", { name: /Svelte/ })).not.toBeInTheDocument();
    expect(input).toHaveValue("");
  });
});
