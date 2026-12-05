'use client';

import type { AppDispatch, T_RootState } from './types';
import { setUbereduxKey } from './store';

export type T_NavigationState = {
  isNavigating: boolean;
  targetPath: string | null;
  history: string[];
  lastNavigatedAt: number | null;
};

export const navigateWithAppRouter = (
  href: string,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  router: { push: (url: string, options?: any) => void; replace?: (url: string, options?: any) => void },
  options?: { replace?: boolean; [key: string]: unknown }
) => {
  return (dispatch: AppDispatch, getState: () => T_RootState) => {
    const currentState = getState();
    const currentHistory: string[] = currentState.redux?.navigation?.history || [];
    const updatedHistory = [...currentHistory, href];

    const isSamePage =
      typeof window !== 'undefined' &&
      (window.location.pathname === href ||
        window.location.pathname + window.location.search === href ||
        href.startsWith('#'));

    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('flash:playsound', {
          detail: { slug: 'toggle' },
          bubbles: true,
        })
      );
    }

    dispatch(setUbereduxKey({ key: 'navigation.targetPath', value: href }));
    dispatch(setUbereduxKey({ key: 'navigation.history', value: updatedHistory }));
    dispatch(setUbereduxKey({ key: 'navigation.lastNavigatedAt', value: Date.now() }));


    if (!isSamePage) {
      dispatch(setUbereduxKey({ key: 'navigation.isNavigating', value: true }));
      dispatch(setUbereduxKey({ key: 'loadingOverlay', value: true }));
      dispatch(setUbereduxKey({ key: 'waiting', value: true }));
    }

    if (options?.replace && router.replace) {
      if (options) {
        router.replace(href, options);
      } else {
        router.replace(href);
      }
    } else {
      if (options) {
        router.push(href, options);
      } else {
        router.push(href);
      }
    }
  };
};

export const finishAppRouterNavigation = () => {
  return (dispatch: AppDispatch) => {
    dispatch(setUbereduxKey({ key: 'navigation.isNavigating', value: false }));
    dispatch(setUbereduxKey({ key: 'navigation.targetPath', value: null }));
    dispatch(setUbereduxKey({ key: 'loadingOverlay', value: false }));
    dispatch(setUbereduxKey({ key: 'waiting', value: false }));
  };
};
