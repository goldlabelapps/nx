"use client";

import React, { useState, useMemo, useEffect } from "react";
import { Box } from "@mui/material";

/* eslint-disable @typescript-eslint/no-explicit-any */
export interface SearchResultsData {
  guides: any[];
  videos: any[];
  features: any[];
  tags: any[];
  roles: any[];
}

export interface UseSearchOptions {
  initialGuides?: any[];
  profileData?: {
    tags?: Array<{ name: string; slug: string; description: string }>;
    roles?: Array<{ id: string; title: string; company: string; period?: string; eraId?: string; summary?: string; skills: string[] }>;
  };
  videosConfig?: {
    items?: Array<{ title: string; tagline: string; description: string; keyFeatures?: string[] }>;
  };
  featuresConfig?: {
    items?: Array<{ title: string; tabLabel?: string; tag?: string; description: string }>;
  };
}

export function useSearch(
  initialGuidesOrOptions: any[] | UseSearchOptions = [],
  optionsParam?: UseSearchOptions
) {
  const options: UseSearchOptions = Array.isArray(initialGuidesOrOptions)
    ? { initialGuides: initialGuidesOrOptions, ...optionsParam }
    : initialGuidesOrOptions;

  const { initialGuides = [], profileData, videosConfig, featuresConfig } = options;

  const [query, setQuery] = useState("");
  const [fetchedGuides, setFetchedGuides] = useState<any[]>([]);

  const hasInitialGuides = initialGuides && initialGuides.length > 0;
  const guides = hasInitialGuides ? initialGuides : fetchedGuides;

  useEffect(() => {
    if (hasInitialGuides || !query.trim() || fetchedGuides.length > 0) {
      return;
    }

    let isMounted = true;
    fetch("/api/markdown")
      .then((res) => (res.ok ? res.json() : { guides: [] }))
      .then((data) => {
        if (isMounted && Array.isArray(data.guides)) {
          setFetchedGuides(data.guides);
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, [hasInitialGuides, query, fetchedGuides.length]);

  const searchResults: SearchResultsData = useMemo(() => {
    if (!query.trim()) {
      return { guides: [], videos: [], features: [], tags: [], roles: [] };
    }
    const q = query.toLowerCase().trim();

    const matchedGuides = (guides || []).filter(
      (g: any) =>
        (g.title && g.title.toLowerCase().includes(q)) ||
        (g.description && g.description.toLowerCase().includes(q)) ||
        (g.tags && g.tags.some((t: string) => t.toLowerCase().includes(q))) ||
        (g.category && g.category.toLowerCase().includes(q)) ||
        (g.cleanSlug && g.cleanSlug.toLowerCase().includes(q))
    );

    const matchedVideos = (videosConfig?.items || []).filter(
      (v: any) =>
        (v.title && v.title.toLowerCase().includes(q)) ||
        (v.tagline && v.tagline.toLowerCase().includes(q)) ||
        (v.description && v.description.toLowerCase().includes(q)) ||
        (v.keyFeatures && v.keyFeatures.some((kf: string) => kf.toLowerCase().includes(q)))
    );

    const matchedFeatures = (featuresConfig?.items || []).filter(
      (f: any) =>
        (f.title && f.title.toLowerCase().includes(q)) ||
        (f.tabLabel && f.tabLabel.toLowerCase().includes(q)) ||
        (f.tag && f.tag.toLowerCase().includes(q)) ||
        (f.description && f.description.toLowerCase().includes(q))
    );

    const matchedTags = (profileData?.tags || []).filter(
      (t: any) =>
        (t.name && t.name.toLowerCase().includes(q)) ||
        (t.slug && t.slug.includes(q)) ||
        (t.description && t.description.toLowerCase().includes(q))
    );

    const matchedRoles = (profileData?.roles || []).filter(
      (r: any) =>
        (r.title && r.title.toLowerCase().includes(q)) ||
        (r.company && r.company.toLowerCase().includes(q)) ||
        (r.skills && r.skills.some((s: string) => s.toLowerCase().includes(q))) ||
        (r.summary && r.summary.toLowerCase().includes(q))
    );

    return {
      guides: matchedGuides,
      videos: matchedVideos,
      features: matchedFeatures,
      tags: matchedTags,
      roles: matchedRoles,
    };
  }, [query, guides, profileData, videosConfig, featuresConfig]);

  const hasResults =
    searchResults.guides.length > 0 ||
    searchResults.videos.length > 0 ||
    searchResults.features.length > 0 ||
    searchResults.tags.length > 0 ||
    searchResults.roles.length > 0;

  return {
    query,
    setQuery,
    searchResults,
    hasResults,
  };
}

export function HighlightText({ text, query }: { text: string; query: string }) {
  if (!query.trim() || !text) return <>{text}</>;

  const escapedQuery = query.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(${escapedQuery})`, "gi");
  const parts = text.split(regex);

  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === query.trim().toLowerCase() ? (
          <Box
            key={i}
            component="mark"
            sx={{
              backgroundColor: "#fde047",
              color: "#0f172a",
              fontWeight: 700,
              px: 0.5,
              borderRadius: "4px",
            }}
          >
            {part}
          </Box>
        ) : (
          part
        )
      )}
    </>
  );
}

export function getContentSnippet(content: string, query: string, maxLength = 110): string {
  if (!content || !query.trim()) return content.slice(0, maxLength);
  const q = query.toLowerCase().trim();
  const lower = content.toLowerCase();
  const index = lower.indexOf(q);
  if (index === -1) return content.slice(0, maxLength) + (content.length > maxLength ? "..." : "");

  const start = Math.max(0, index - 25);
  const end = Math.min(content.length, index + query.length + 65);
  let snippet = content.slice(start, end);
  if (start > 0) snippet = "..." + snippet;
  if (end < content.length) snippet = snippet + "...";
  return snippet;
}
