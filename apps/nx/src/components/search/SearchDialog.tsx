"use client";

import React from "react";
import { SearchDialog as ThemeSearchDialog, SearchDialogProps, SearchIconButton } from "@goldlabelapps/theme";
import { profileData } from "@/data/profileData";
import { videosConfig, featuresConfig } from "@/lib/nxConfig";

export function SearchDialog(props: SearchDialogProps) {
  return (
    <ThemeSearchDialog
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

export { SearchIconButton };
