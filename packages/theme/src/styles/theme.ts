import { createTheme } from '@mui/material/styles';
import type { DesignSystemMode, DesignSystemThemeConfig } from '../design-system/types';

export function createAppTheme(mode: DesignSystemMode = 'dark', themeConfig?: DesignSystemThemeConfig) {
  const isDark = mode === 'dark';
  const resolvedPrimary = themeConfig?.primary ?? (isDark ? '#0CF3DA' : '#126A71');
  const resolvedSecondary = themeConfig?.secondary ?? (isDark ? '#24C3B2' : '#24C3B2');

  const paletteMap = {
    dark: {
      primary: resolvedPrimary,
      secondary: resolvedSecondary,
      background: '#126A71',
      paper: '#0b2529',
      text: '#f0fdfc',
      textSecondary: '#7fc3be',
      border: 'rgba(12, 243, 218, 0.18)',
      borderSoft: 'rgba(12, 243, 218, 0.10)',
      shadow: '0 12px 40px rgba(0, 0, 0, 0.5)',
      buttonShadow: '0 12px 30px rgba(12, 243, 218, 0.25)',
      error: {
        main: '#F87171',
        light: '#FCA5A5',
        dark: '#EF4444',
        contrastText: '#041416',
      },
      warning: {
        main: '#FBBF24',
        light: '#FDE047',
        dark: '#F59E0B',
        contrastText: '#041416',
      },
      info: {
        main: '#0CF3DA',
        light: '#7DF7EA',
        dark: '#24C3B2',
        contrastText: '#041416',
      },
      success: {
        main: '#4ADE80',
        light: '#86EFAC',
        dark: '#22C55E',
        contrastText: '#041416',
      },
    },
    light: {
      primary: resolvedPrimary,
      secondary: resolvedSecondary,
      background: '#126A71',
      paper: '#FFFFFF',
      text: '#0d3236',
      textSecondary: '#3d6a6f',
      border: 'rgba(18, 106, 113, 0.16)',
      borderSoft: 'rgba(18, 106, 113, 0.08)',
      shadow: '0 12px 40px rgba(18, 106, 113, 0.12)',
      buttonShadow: '0 12px 30px rgba(18, 106, 113, 0.18)',
      error: {
        main: '#DC2626',
        light: '#EF4444',
        dark: '#991B1B',
        contrastText: '#FFFFFF',
      },
      warning: {
        main: '#D97706',
        light: '#F59E0B',
        dark: '#92400E',
        contrastText: '#FFFFFF',
      },
      info: {
        main: '#126A71',
        light: '#24C3B2',
        dark: '#0e545a',
        contrastText: '#FFFFFF',
      },
      success: {
        main: '#16A34A',
        light: '#22C55E',
        dark: '#166534',
        contrastText: '#FFFFFF',
      },
    },
  };
  const palette = paletteMap[mode && mode in paletteMap ? (mode as keyof typeof paletteMap) : 'light'];

  const resolvedPalette = {
    ...palette,
    background: themeConfig?.background ?? palette.background,
    paper: themeConfig?.paper ?? palette.paper,
    text: themeConfig?.text ?? palette.text,
    textSecondary: themeConfig?.textSecondary ?? palette.textSecondary,
  };

  return createTheme({
    palette: {
      mode,
      primary: {
        main: resolvedPalette.primary,
        contrastText: isDark ? '#041416' : '#FFFFFF',
      },
      secondary: {
        main: resolvedPalette.secondary,
        contrastText: isDark ? '#041416' : '#FFFFFF',
      },
      error: palette.error,
      warning: palette.warning,
      info: palette.info,
      success: palette.success,
      background: {
        default: resolvedPalette.background,
        paper: resolvedPalette.paper,
      },
      text: {
        primary: resolvedPalette.text,
        secondary: resolvedPalette.textSecondary,
      },
    },
    shape: {
      borderRadius: 3
    },
    typography: {
      fontFamily: 'var(--font-title)',
      h1: {
        fontFamily: 'var(--font-title)',
        fontWeight: 400,
        fontSize: '2.5rem',
        lineHeight: 1.05,
        letterSpacing: '-0.02em',
        color: resolvedPalette.secondary,
      },
      h2: {
        fontFamily: 'var(--font-title)',
        fontWeight: 400,
        fontSize: '2rem',
        lineHeight: 1.1,
        color: resolvedPalette.secondary,
      },
      h3: {
        fontFamily: 'var(--font-title)',
        fontWeight: 400,
        fontSize: '1.5rem',
        color: resolvedPalette.secondary,
      },
      h4: {
        fontFamily: 'var(--font-title)',
        fontWeight: 400,
        fontSize: '1.25rem',
        color: resolvedPalette.secondary,
      },
      h5: {
        fontFamily: 'var(--font-title)',
        fontWeight: 400,
        fontSize: '1.1rem',
        color: resolvedPalette.secondary,
      },
      h6: {
        fontFamily: 'var(--font-title)',
        fontWeight: 400,
        fontSize: '1rem',
        color: resolvedPalette.secondary,
      },
      subtitle1: {
        fontFamily: 'var(--font-title)',
        fontWeight: 400,
      },
      subtitle2: {
        fontFamily: 'var(--font-title)',
        fontWeight: 400,
      },
      button: {
        textTransform: 'none',
        fontWeight: 400,
        letterSpacing: '0.01em'
      }
    },
    components: {
      MuiFormHelperText: {
        styleOverrides: {
          root: {
            '&.Mui-error': {
              color: isDark ? '#FCA5A5' : '#DC2626',
              fontWeight: 500,
            },
          },
        },
      },
      MuiInputBase: {
        styleOverrides: {
          root: {
            backgroundColor: isDark ? '#1E293B' : undefined,
            '&.Mui-error .MuiOutlinedInput-notchedOutline': {
              borderColor: isDark ? '#F87171' : '#DC2626',
            },
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: '3px',
            padding: '0.7rem 1.2rem',
            boxShadow: resolvedPalette.buttonShadow,
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            border: `1px solid ${resolvedPalette.border}`,
            boxShadow: resolvedPalette.shadow,
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            borderRadius: '3px',
            border: `1px solid ${resolvedPalette.borderSoft}`,
          },
        },
      },
    },
  });
}

export default createAppTheme;