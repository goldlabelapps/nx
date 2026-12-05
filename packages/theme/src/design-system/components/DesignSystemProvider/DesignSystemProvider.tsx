'use client';

import { useMemo } from 'react';
import { CssBaseline, GlobalStyles, ThemeProvider } from '@mui/material';
import { createAppTheme } from '../../../styles/theme';
import type { DesignSystemProviderProps } from './types';
import { getNxStyle } from '../nxStyle';

import { Waiting } from '../../../components/navigation/Waiting';

function resolveInitialMode(mode?: 'light' | 'dark') {
  return mode || 'dark';
}

export default function DesignSystemProvider({
  children,
  mode,
  themeConfig,
  waiting,
}: DesignSystemProviderProps) {
  const resolvedMode = useMemo(() => resolveInitialMode(mode), [mode]);
  const theme = createAppTheme(resolvedMode, themeConfig);
  const style = getNxStyle(resolvedMode);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <GlobalStyles
        styles={{
          ...style,
          body: {
            ...style.body,
            backgroundColor: theme.palette.background.default,
            color: theme.palette.text.primary,
            transition: 'background-color 0.2s ease',
          },
        }}
      />
      {waiting === false ? null : waiting || <Waiting isDark={resolvedMode === 'dark'} />}
      {children}
    </ThemeProvider>
  );
}
