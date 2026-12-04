import type { NotifyThemeColors, NotifyThemeMode, ResolvedNotifyTheme } from './types';

export const DEFAULT_DARK_THEME_COLORS: Required<NotifyThemeColors> = {
  primary: '#0CF3DA',
  primaryContrast: '#081D20',
  background: 'rgba(8, 29, 32, 0.96)',
  text: '#f0fdfc',
  textMuted: '#94a3b8',
  border: 'rgba(12, 243, 218, 0.35)',
  shadow: '0 10px 30px -5px rgba(0, 0, 0, 0.6), 0 0 20px rgba(12, 243, 218, 0.1)',
  inputBackground: 'rgba(4, 20, 22, 0.95)',
  inputText: '#f0fdfc',
  inputBorder: 'rgba(12, 243, 218, 0.35)',
  bubbleOperatorBackground: '#1f2c34',
  bubbleOperatorText: '#f0fdfc',
  bubbleOperatorBorder: 'rgba(12, 243, 218, 0.25)',
  bubbleOperatorTitle: '#0CF3DA',
  bubbleUserBackground: '#005c4b',
  bubbleUserText: '#ffffff',
  bubbleUserBorder: 'rgba(16, 185, 129, 0.4)',
  bubbleUserTitle: '#6ee7b7',
};

export const DEFAULT_LIGHT_THEME_COLORS: Required<NotifyThemeColors> = {
  primary: '#0d9488',
  primaryContrast: '#ffffff',
  background: 'rgba(255, 255, 255, 0.96)',
  text: '#0f172a',
  textMuted: '#64748b',
  border: 'rgba(15, 23, 42, 0.12)',
  shadow: '0 10px 30px -5px rgba(0, 0, 0, 0.12), 0 0 20px rgba(0, 0, 0, 0.05)',
  inputBackground: 'rgba(241, 245, 249, 0.95)',
  inputText: '#0f172a',
  inputBorder: 'rgba(15, 23, 42, 0.18)',
  bubbleOperatorBackground: '#f1f5f9',
  bubbleOperatorText: '#0f172a',
  bubbleOperatorBorder: 'rgba(15, 23, 42, 0.08)',
  bubbleOperatorTitle: '#0d9488',
  bubbleUserBackground: '#dcf8c6',
  bubbleUserText: '#0f172a',
  bubbleUserBorder: 'rgba(16, 185, 129, 0.3)',
  bubbleUserTitle: '#047857',
};

/**
 * Resolves the effective theme mode and color palette given optional mode, color overrides, and primary color shorthand.
 */
export function resolveNotifyTheme(
  theme?: NotifyThemeMode,
  colors?: Partial<NotifyThemeColors>,
  primaryColor?: string
): ResolvedNotifyTheme {
  const mode: NotifyThemeMode = theme === 'light' ? 'light' : 'dark';
  const defaults = mode === 'light' ? DEFAULT_LIGHT_THEME_COLORS : DEFAULT_DARK_THEME_COLORS;

  const effectivePrimary = primaryColor || colors?.primary || defaults.primary;
  const hasCustomPrimary = Boolean(primaryColor || colors?.primary);

  const effectiveOperatorTitle =
    colors?.bubbleOperatorTitle ||
    (hasCustomPrimary ? effectivePrimary : defaults.bubbleOperatorTitle);

  return {
    mode,
    colors: {
      ...defaults,
      ...colors,
      primary: effectivePrimary,
      bubbleOperatorTitle: effectiveOperatorTitle,
    },
  };
}
