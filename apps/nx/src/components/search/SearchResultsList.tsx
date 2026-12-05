"use client";

import React from "react";
import { SearchResultsList as ThemeSearchResultsList, SearchResultsListProps } from "@goldlabelapps/theme";
import { profileData } from "@/data/profileData";

export function SearchResultsList(props: SearchResultsListProps) {
  return <ThemeSearchResultsList allTags={profileData.tags} {...props} />;
}
