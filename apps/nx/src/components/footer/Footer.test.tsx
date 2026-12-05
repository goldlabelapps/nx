import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Footer } from "./Footer";
import { footerConfig, nxConfig } from "@/lib/nxConfig";

describe("Footer component", () => {
  it("renders columns and bottom legal links without duplicating the header row", () => {
    render(<Footer />);

    expect(screen.getByRole("heading", { name: "Apps" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Tags/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Links" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Contact" })).toBeInTheDocument();

    footerConfig.bottomLinks.forEach((link) => {
      expect(screen.getAllByText(link.label).length).toBeGreaterThan(0);
    });

    expect(screen.queryByText(footerConfig.copyright)).not.toBeInTheDocument();

    const githubLinks = screen.getAllByRole("link", { name: "GitHub Repository" });
    expect(githubLinks.length).toBeGreaterThan(0);
    expect(githubLinks[0]).toHaveAttribute("href", nxConfig.social?.github || "https://github.com/goldlabelapps");
    expect(githubLinks[0]).toHaveAttribute("target", "_blank");
  });
});
