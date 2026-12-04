import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { SettingsDialog } from "./SettingsDialog";
import { useIsGod } from "@/hooks/useIsGod";

const pushMock = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: pushMock,
    refresh: vi.fn(),
    replace: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    prefetch: vi.fn(),
  }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => "/",
}));

vi.mock("@/context/ThemeContext", () => ({
  useTheme: () => ({ theme: "light", setTheme: vi.fn() }),
}));

vi.mock("@/hooks/useIsGod", () => ({
  useIsGod: vi.fn(),
}));

describe("SettingsDialog", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("does not render God Mode button when user is not god", () => {
    vi.mocked(useIsGod).mockReturnValue({
      isGod: false,
      isLoading: false,
      user: null,
      uid: null,
    });

    render(<SettingsDialog open={true} onClose={() => {}} />);

    expect(screen.getByText("Settings")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /god mode/i })).not.toBeInTheDocument();
  });

  it("renders God Mode button when user is god and navigates on click", () => {
    vi.mocked(useIsGod).mockReturnValue({
      isGod: true,
      isLoading: false,
      user: { uid: "god-uid" } as unknown as import("firebase/auth").User,
      uid: "god-uid",
    });

    const handleClose = vi.fn();
    render(<SettingsDialog open={true} onClose={handleClose} />);

    const godButton = screen.getByRole("button", { name: /god mode/i });
    expect(godButton).toBeInTheDocument();

    fireEvent.click(godButton);
    expect(handleClose).toHaveBeenCalledTimes(1);
    expect(pushMock).toHaveBeenCalledWith("/godmode");
  });
});
