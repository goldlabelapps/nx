import UbereduxProvider from './UbereduxProvider';
import { useSlice } from './hooks/useSlice';
import { useDispatch } from './hooks/useDispatch';
import { useSiteManifest } from './hooks/useSiteManifest';
import { SiteManifestWatcher } from './SiteManifestWatcher';
import { initialState, setUbereduxKey, resetUberedux, store } from './store';
import { AppRouterLink, NavigationWatcher } from './AppRouterLink';
import { navigateWithAppRouter, finishAppRouterNavigation } from './navigation';
import {
  clearPersistedThemeMode,
  readPersistedThemeModeFromStorage,
  selectPersistedThemeMode,
  setPersistedThemeMode,
  themePreferencePersistor,
  themePreferenceStore,
} from './themePreferenceStore';

export {
  UbereduxProvider,
  AppRouterLink,
  AppRouterLink as Link,
  NavigationWatcher,
  SiteManifestWatcher,
  navigateWithAppRouter,
  finishAppRouterNavigation,
  initialState,
  useSlice,
  useDispatch,
  useSiteManifest,
  setUbereduxKey,
  resetUberedux,
  store,
  setPersistedThemeMode,
  clearPersistedThemeMode,
  selectPersistedThemeMode,
  readPersistedThemeModeFromStorage,
  themePreferenceStore,
  themePreferencePersistor,
};

export type { SiteManifestState } from './hooks/useSiteManifest';
export type {
  T_RootState,
  T_UbereduxDispatch,
  AppDispatch,
  T_NavigationState,
  T_PersistedThemeMode,
  T_ThemePreferenceState,
  T_ThemePreferenceRootState,
  T_ThemePreferenceStore,
} from './types';