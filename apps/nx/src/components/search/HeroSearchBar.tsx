"use client";

import React from "react";
import { HeroSearchBar as ThemeHeroSearchBar, HeroSearchBarProps } from "@goldlabelapps/theme";
import { profileData } from "@/data/profileData";
import { videosConfig, featuresConfig } from "@/lib/nxConfig";

export function HeroSearchBar(props: HeroSearchBarProps) {
  return (
    <ThemeHeroSearchBar
      founderName={profileData.founder.name}
      founderTitle={profileData.founder.title}
      founderTagline={profileData.founder.tagline}
      tags={profileData.tags}
      searchOptions={{
        profileData,
        videosConfig,
        featuresConfig,
        ...props.searchOptions,
      }}
      {...props}
    />
  );
}
