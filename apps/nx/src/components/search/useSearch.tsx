"use client";

import { useSearch as useThemeSearch, UseSearchOptions, SearchResultsData, HighlightText, getContentSnippet } from "@goldlabelapps/theme";
import { profileData } from "@/data/profileData";
import { videosConfig, featuresConfig } from "@/lib/nxConfig";

export function useSearch(initialGuides: Record<string, unknown>[] = [], options?: UseSearchOptions) {
  return useThemeSearch({
    initialGuides,
    profileData,
    videosConfig,
    featuresConfig,
    ...options,
  });
}

export { HighlightText, getContentSnippet };
export type { SearchResultsData };
