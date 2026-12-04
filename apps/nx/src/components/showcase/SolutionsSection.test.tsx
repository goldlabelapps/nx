import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { SolutionsSection } from "./SolutionsSection";
import { solutionsConfig } from "@/lib/nxConfig";

describe("SolutionsSection component", () => {
  it("renders both standard and enterprise tiers", () => {
    render(<SolutionsSection />);

    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent(solutionsConfig.title);

    solutionsConfig.cards.forEach((card) => {
      expect(screen.getByText(card.heading)).toBeInTheDocument();
      expect(screen.getByText(card.cta.label)).toBeInTheDocument();
    });
  });
});
