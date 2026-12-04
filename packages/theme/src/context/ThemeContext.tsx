"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type Theme = "light" | "dark";
export type ThemeMode = "light" | "dark" | "system";

export interface ThemeContextType {
  theme: Theme;
  mode: ThemeMode;
  setTheme: (theme: Theme) => void;
  setMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
}

export const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>("dark");
  const [theme, setThemeState] = useState<Theme>("dark");
  const [_mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const root = document.documentElement;
    root.classList.remove("light");
    root.classList.add("dark");
    root.style.colorScheme = "dark";
    try {
      localStorage.removeItem("theme");
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  const setMode = (newMode: ThemeMode) => {
    setModeState(newMode);
    const resolvedTheme: Theme = newMode === "system" ? "dark" : newMode;
    setThemeState(resolvedTheme);
    const root = document.documentElement;
    root.classList.remove(resolvedTheme === "dark" ? "light" : "dark");
    root.classList.add(resolvedTheme);
    root.style.colorScheme = resolvedTheme;
  };

  const setTheme = (newTheme: Theme) => {
    setMode(newTheme);
  };

  const toggleTheme = () => {
    const next: ThemeMode = mode === "light" ? "dark" : mode === "dark" ? "system" : "light";
    setMode(next);
  };

  return (
    <ThemeContext.Provider value={{ theme, mode, setTheme, setMode, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextType {
  const context = useContext(ThemeContext);
  if (!context) {
    return {
      theme: "dark",
      mode: "dark",
      setTheme: () => {},
      setMode: () => {},
      toggleTheme: () => {},
    };
  }
  return context;
}
