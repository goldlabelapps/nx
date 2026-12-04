import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import HomePage from "./page";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
  useSearchParams: () => ({ get: () => null }),
  usePathname: () => "/",
}));

vi.mock("@/components/hero/ParticleCanvas", () => ({
  ParticleCanvas: () => <div data-testid="mock-particle-canvas" />,
}));

vi.mock("@goldlabelapps/uberedux", () => {
  const MockLink = React.forwardRef<
    HTMLAnchorElement,
    React.AnchorHTMLAttributes<HTMLAnchorElement> & { href?: string }
  >(function MockLink({ href, children, ...props }, ref) {
    return (
      <a href={href} ref={ref} {...props}>
        {children}
      </a>
    );
  });
  MockLink.displayName = "MockAppRouterLink";
  return {
    AppRouterLink: MockLink,
  };
});

vi.mock("@goldlabelapps/flash", () => ({
  CleverText: ({ text }: { text: string }) => <span data-testid="clever-text">{text}</span>,
}));

describe("HomePage assembly", () => {
  it("renders framework landing page with headline, tech tags, and CleverText", () => {
    render(<HomePage />);
    const pillLink = screen.getByRole("link", { name: /by Goldlabel°/i });
    expect(pillLink).toBeInTheDocument();
    expect(pillLink).toHaveAttribute("href", "https://goldlabel.pro");
    expect(pillLink).toHaveAttribute("target", "_blank");

    const openSourceLink = screen.getByRole("link", { name: /Open Source/i });
    expect(openSourceLink).toBeInTheDocument();
    expect(openSourceLink).toHaveAttribute("href", "https://github.com/goldlabelapps/nx");
    expect(openSourceLink).toHaveAttribute("target", "_blank");

    expect(screen.getAllByText(/NX°/i)[0]).toBeInTheDocument();
    expect(screen.getByText(/rapidly bootstrapping modern apps/i)).toBeInTheDocument();
    expect(screen.getByText("Developer Overview")).toBeInTheDocument();
    expect(screen.getByText("Developer Guide")).toBeInTheDocument();
    expect(screen.getByText("Installation & Setup")).toBeInTheDocument();
    expect(screen.getByText("Testing & Verification")).toBeInTheDocument();
  });
});
