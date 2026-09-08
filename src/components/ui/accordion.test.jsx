import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

describe("AccordionContent", () => {
  it("forwards primitive props to Radix content instead of the inner text wrapper", () => {
    render(
      <Accordion type="single" collapsible defaultValue="details">
        <AccordionItem value="details">
          <AccordionTrigger>Details</AccordionTrigger>
          <AccordionContent forceMount data-testid="accordion-content">
            Useful details
          </AccordionContent>
        </AccordionItem>
      </Accordion>,
    );

    const content = screen.getByTestId("accordion-content");
    expect(content).toHaveAttribute("data-state", "open");
    expect(screen.getByText("Useful details")).not.toHaveAttribute("data-state", "open");
  });
});
