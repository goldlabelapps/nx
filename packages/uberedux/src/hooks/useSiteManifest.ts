'use client';

import { useSlice } from './useSlice';

export interface SiteManifestState<T = Record<string, unknown>> {
  data: T | null;
  isLoading: boolean;
  isLoaded: boolean;
  error: string | null;
}

export function useSiteManifest<T = Record<string, unknown>>(): SiteManifestState<T> {
  let slice: ReturnType<typeof useSlice> | null = null;
  try {
    slice = useSlice();
  } catch {
    // Redux context not available
  }
  const manifestState = slice?.siteManifest as SiteManifestState<T> | undefined;

  return {
    data: manifestState?.data ?? null,
    isLoading: manifestState?.isLoading ?? false,
    isLoaded: manifestState?.isLoaded ?? false,
    error: manifestState?.error ?? null,
  };
}
