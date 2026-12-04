import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { ThemeToggle } from "../../../src/components/ui/ThemeToggle";
import { ThemeProvider } from "../../../src/context/ThemeContext";

describe("ThemeToggle Component in @goldlabelapps/theme", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.className = "";
  });

  afterEach(() => {
    cleanup();
  });

  it("renders segmented control with Light, Dark, and System options with icons", () => {
    render(
      <ThemeProvider>
        <ThemeToggle variant="segmented" />
      </ThemeProvider>
    );

    const systemRadio = screen.getByRole("radio", { name: /system/i });
    const lightRadio = screen.getByRole("radio", { name: /light/i });
    const darkRadio = screen.getByRole("radio", { name: /dark/i });

    expect(systemRadio).toBeTruthy();
    expect(lightRadio).toBeTruthy();
    expect(darkRadio).toBeTruthy();

    expect(darkRadio.getAttribute("aria-checked")).toBe("true");
  });

  it("switches theme mode when option is clicked", () => {
    const handleChange = vi.fn();
    render(
      <ThemeProvider>
        <ThemeToggle variant="segmented" onChange={handleChange} />
      </ThemeProvider>
    );

    const darkRadio = screen.getByRole("radio", { name: /dark/i });
    fireEvent.click(darkRadio);

    expect(darkRadio.getAttribute("aria-checked")).toBe("true");
    expect(handleChange).toHaveBeenCalledWith("dark");
  });
});
