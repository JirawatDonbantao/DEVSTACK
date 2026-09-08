import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { EmptyState, ErrorState, LoadingState } from "@/components/common/states";

describe("common states", () => {
  it("announces loading without showing an unlabeled spinner", () => {
    render(<LoadingState label="Loading technologies" />);
    expect(screen.getByRole("status", { name: "Loading technologies" })).toHaveAttribute("aria-busy", "true");
  });

  it("gives empty states a useful next action", () => {
    render(<EmptyState title="No favorites yet" description="Save a technology to find it here." action={{ href: "/technologies", label: "Explore technologies" }} />);
    expect(screen.getByRole("link", { name: "Explore technologies" })).toHaveAttribute("href", "/technologies");
  });

  it("creates a unique heading relationship for every empty state", () => {
    render(
      <>
        <EmptyState title="No favorites yet" description="Save something to find it here." />
        <EmptyState title="No stacks yet" description="Build a stack to find it here." />
      </>,
    );

    const states = screen.getAllByRole("region");
    const labels = states.map((state) => state.getAttribute("aria-labelledby"));

    expect(labels[0]).toBeTruthy();
    expect(labels[0]).not.toBe(labels[1]);
  });

  it("allows the not-found state to remain the page heading", () => {
    render(<EmptyState headingLevel={1} title="This page is not in the stack" description="Try another address." />);
    expect(screen.getByRole("heading", { level: 1, name: "This page is not in the stack" })).toBeInTheDocument();
  });

  it("uses an alert for actionable errors", () => {
    render(<ErrorState title="Could not load data" description="Try again in a moment." />);
    expect(screen.getByRole("alert")).toHaveTextContent("Could not load data");
  });

  it("allows an error state to supply the page heading", () => {
    render(<ErrorState headingLevel={1} title="Something interrupted this page" description="Try again." />);
    expect(screen.getByRole("heading", { level: 1, name: "Something interrupted this page" })).toBeInTheDocument();
  });
});
