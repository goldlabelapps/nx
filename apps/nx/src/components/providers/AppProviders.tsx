"use client";

import React from "react";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import { DesignSystemProvider } from "@goldlabelapps/theme";
import { UbereduxProvider } from "@goldlabelapps/uberedux";
import { ThemeProvider, useTheme } from "@/context/ThemeContext";
import { nxConfig } from "@/lib/nxConfig";
function DesignSystemBridge({ children }: { children: React.ReactNode }) {
  const { theme } = useTheme();
  const themeConfig = theme === "dark" ? nxConfig.theme.dark : nxConfig.theme.light;

  return (
    <DesignSystemProvider mode={theme} themeConfig={themeConfig}>
      {children}
    </DesignSystemProvider>
  );
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <AppRouterCacheProvider>
      <UbereduxProvider>
        <ThemeProvider>
          <DesignSystemBridge>{children}</DesignSystemBridge>
        </ThemeProvider>
      </UbereduxProvider>
    </AppRouterCacheProvider>
  );
}

