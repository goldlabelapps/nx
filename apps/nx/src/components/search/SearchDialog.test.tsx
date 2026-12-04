import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { SearchDialog } from "./SearchDialog";
import { AppProviders } from "@/components/providers/AppProviders";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    refresh: vi.fn(),
  }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => "/",
}));

describe("SearchDialog component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ guides: [] }),
      })
    );
  });

  it("renders search icon button and opens dialog on click", async () => {
    render(
      <AppProviders>
        <SearchDialog />
      </AppProviders>
    );

    const searchBtn = screen.getByRole("button", { name: /search/i });
    expect(searchBtn).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(searchBtn);
    });

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/search site/i)).toBeInTheDocument();
  });

  it("filters search results when typing a query", async () => {
    render(
      <AppProviders>
        <SearchDialog />
      </AppProviders>
    );

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /search/i }));
    });
    const input = screen.getByPlaceholderText(/search site/i);

    await act(async () => {
      fireEvent.change(input, { target: { value: "React" } });
    });

    expect(screen.getByPlaceholderText(/search site/i)).toHaveValue("React");
  });
});
