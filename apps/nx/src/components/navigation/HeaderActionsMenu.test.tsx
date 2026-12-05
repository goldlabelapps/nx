import React from "react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { HeaderActionsMenu } from "./HeaderActionsMenu";
import { ThemeProvider } from "@/context/ThemeContext";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    refresh: vi.fn(),
    replace: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    prefetch: vi.fn(),
  }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => "/",
}));

vi.mock("@goldlabelapps/uberedux", () => ({
  useSiteManifest: () => ({ data: null, isLoading: false, isLoaded: true, error: null }),
}));

describe("HeaderActionsMenu", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.className = "";
  });

  it("closes the settings dialog when the theme mode is switched", async () => {
    render(
      <ThemeProvider>
        <HeaderActionsMenu />
      </ThemeProvider>
    );

    // Open settings dialog
    const settingsButton = screen.getByRole("button", { name: /settings/i });
    fireEvent.click(settingsButton);

    // Verify dialog is open
    expect(screen.getByRole("dialog", { name: /settings/i })).toBeInTheDocument();

    // Click light theme option
    const lightRadio = screen.getByRole("radio", { name: /light/i });
    fireEvent.click(lightRadio);

    // Verify settings dialog is closed
    await waitFor(() => {
      expect(screen.queryByRole("dialog", { name: /settings/i })).not.toBeInTheDocument();
    });
  }, 30000);
});
