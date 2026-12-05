"use client";

import React from "react";
import { AppRouterLink as Link, setUbereduxKey, useDispatch, useSiteManifest } from "@goldlabelapps/uberedux";

export interface ManifestTagItem {
  name: string;
  count: number;
  docs?: string[];
}

export interface SiteManifestData {
  content?: {
    tags?: ManifestTagItem[];
    count?: number;
  };
}

export interface TagItem {
  label: string;
  slug: string;
  count?: number;
}

export interface NXTagsColumnProps {
  tags?: TagItem[];
  totalCount?: number;
  title?: string;
  className?: string;
}

export function NXTagsColumn({
  tags = [],
  totalCount: totalCountProp,
  title,
  className = "",
}: NXTagsColumnProps) {
  const { data } = useSiteManifest<SiteManifestData>();
  let dispatch: ReturnType<typeof useDispatch> | null = null;
  try {
    dispatch = useDispatch();
  } catch {
    // Redux context not available
  }

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
      return;
    }
    if (dispatch) {
      dispatch(setUbereduxKey({ key: "waiting", value: true }));
      dispatch(setUbereduxKey({ key: "loadingOverlay", value: true }));
      dispatch(setUbereduxKey({ key: "navigation.isNavigating", value: true }));
    }
  };

  const rawTags: ManifestTagItem[] = (data?.content?.tags && data.content.tags.length > 0)
    ? data.content.tags
    : (tags || []).map((t) => ({ name: t.label, count: t.count ?? 0 }));
  const totalCount = totalCountProp ?? rawTags.length;
  const topThree = [...rawTags]
    .sort((a, b) => b.count - a.count)
    .slice(0, 3);

  const displayTitle = title ?? `Tags (${totalCount})`;

  return (
    <div className={`space-y-3 ${className}`}>
      <h4 className="text-xs font-bold text-slate-900 dark:text-slate-200 uppercase tracking-wider">
        {displayTitle}
      </h4>
      {topThree.length > 0 ? (
        <ul className="space-y-2 text-xs sm:text-sm">
          {topThree.map((tag) => (
            <li key={tag.name}>
              <Link
                href={`/tag/${encodeURIComponent(tag.name)}`}
                target="_self"
                onClick={handleLinkClick}
                className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                <span>
                  {tag.name} ({tag.count})
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-xs text-slate-400 dark:text-slate-500">No tags found</p>
      )}
    </div>
  );
}

