import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Header } from "./Header";
import { AppProviders } from "@/components/providers/AppProviders";
import { siteConfig } from "@/lib/nxConfig";

const pushMock = vi.fn();
const refreshMock = vi.fn();

vi.mock("@/lib/firebase/client", () => ({
  getFirebaseClientAuth: () => ({}),
}));

vi.mock("firebase/auth", () => ({
  onAuthStateChanged: (_auth: unknown, callback: (user: unknown) => void) => {
    callback(null);
    return () => {};
  },
  signOut: vi.fn(),
}));

vi.mock("next/navigation", async () => {
  const actual = await vi.importActual<typeof import("next/navigation")>("next/navigation");
  return {
    ...actual,
    useRouter: () => ({
      push: pushMock,
      refresh: refreshMock,
    }),
    useSearchParams: () => new URLSearchParams(),
    usePathname: () => "/",
  };
});

describe("Header component", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ authenticated: false }),
      })
    );

    vi.stubGlobal("confirm", vi.fn().mockReturnValue(true));
  });

  it("renders brand logo and navigation links", async () => {
    await act(async () => {
      render(<AppProviders><Header /></AppProviders>);
    });
    expect(screen.getByLabelText(siteConfig.brand.name)).toBeInTheDocument();

    siteConfig.navigation.links.forEach((link) => {
      if (link.icon === "Github") {
        expect(screen.getByTitle(link.label)).toBeInTheDocument();
      } else {
        expect(screen.getByText(link.label)).toBeInTheDocument();
      }
    });
  });

  it("passes iconOnly prop to logo when iconOnly is set", async () => {
    let container: HTMLElement;
    await act(async () => {
      const res = render(<AppProviders><Header iconOnly /></AppProviders>);
      container = res.container;
    });
    expect(screen.getByLabelText(siteConfig.brand.name)).toBeInTheDocument();
    expect(container!.querySelector("span.font-extrabold")).not.toBeInTheDocument();
  });

  it("renders sign-in action when toggle menu is toggled open, and opens sign-in dialog when clicked", async () => {
    render(<AppProviders><Header /></AppProviders>);

    const userMenuBtn = screen.getByRole("button", { name: /toggle menu/i });
    fireEvent.click(userMenuBtn);

    const signInBtn = screen.getByRole("button", { name: /sign in/i });
    expect(signInBtn).toBeInTheDocument();

    fireEvent.click(signInBtn);

    expect(screen.getByRole("dialog", { name: /sign in/i })).toBeInTheDocument();
  });

  it("opens Reset App Data confirm dialog when button is clicked inside settings", async () => {
    await act(async () => {
      render(<AppProviders><Header /></AppProviders>);
    });

    const userMenuBtn = screen.getByRole("button", { name: /toggle menu/i });
    await act(async () => {
      fireEvent.click(userMenuBtn);
    });

    const settingsBtn = screen.getByRole("button", { name: /settings/i });
    await act(async () => {
      fireEvent.click(settingsBtn);
    });

    const resetBtn = screen.getByRole("button", { name: /reset app/i });
    await act(async () => {
      fireEvent.click(resetBtn);
    });

    expect(screen.getByRole("dialog", { name: /reset app data\?/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /reset app data/i })).toBeInTheDocument();
  }, 30000);

  it("replaces sign-in action with account avatar link when authenticated", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ authenticated: true }),
    });

    vi.stubGlobal("fetch", fetchMock);

    await act(async () => {
      render(<AppProviders><Header /></AppProviders>);
    });

    const user = userEvent.setup();
    const userMenuBtn = await screen.findByRole("button", { name: /toggle menu/i });
    await act(async () => {
      await user.click(userMenuBtn);
    });

    await waitFor(() => {
      expect(screen.getByRole("link", { name: /account/i })).toBeInTheDocument();
    });

    expect(screen.getByRole("link", { name: /account/i })).toHaveAttribute("href", "/account");
    expect(screen.queryByRole("button", { name: /sign in/i })).not.toBeInTheDocument();
  });

  it("updates background styling on scroll", async () => {
    const { container } = render(<AppProviders><Header /></AppProviders>);
    const header = container.querySelector("header");
    expect(header).toHaveClass("bg-transparent");

    await waitFor(() => {
      expect(header).toBeInTheDocument();
    });

    // Simulate scroll
    window.scrollY = 50;
    act(() => {
      fireEvent.scroll(window);
    });
    expect(header).toHaveClass("bg-white/95");
  });
});
