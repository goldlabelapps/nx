"use client";

import React from "react";
import { AppRouterLink as Link, setUbereduxKey, useDispatch, useSiteManifest } from "@goldlabelapps/uberedux";

export interface ManifestDocItem {
  path: string;
  slug: string;
  frontmatter?: {
    order?: number;
    title?: string;
    description?: string;
    category?: string;
  };
}

export interface DocsSiteManifestData {
  content?: {
    docs?: ManifestDocItem[];
  };
}

export interface DocsColProps {
  title?: string;
  className?: string;
}

export function DocsCol({
  title = "Links",
  className = "",
}: DocsColProps) {
  const { data } = useSiteManifest<DocsSiteManifestData>();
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

  const docs = (data?.content?.docs ?? []).filter((doc) => {
    const category = doc.frontmatter?.category?.toLowerCase();
    const isLegalCategory = category === "legal";
    const isLegalSlug = doc.slug ? doc.slug.toLowerCase().startsWith("legal") : false;
    return !isLegalCategory && !isLegalSlug;
  });

  // Group docs by top-level folder under md/ (or slug path)
  const docsByFolder: Record<string, ManifestDocItem[]> = {};

  for (const doc of docs) {
    const parts = doc.slug ? doc.slug.split('/') : [];
    if (parts.length === 0) continue;
    
    // Top level folder, e.g. "developer", "cartridges"
    const folder = parts.length > 1 ? parts[0] : "root";
    if (!docsByFolder[folder]) {
      docsByFolder[folder] = [];
    }
    docsByFolder[folder].push(doc);
  }

  // Sort docs inside each folder by order (lowest number first)
  const folderNames = Object.keys(docsByFolder);
  for (const folder of folderNames) {
    docsByFolder[folder].sort((a, b) => {
      const orderA = a.frontmatter?.order ?? 999;
      const orderB = b.frontmatter?.order ?? 999;
      return orderA - orderB;
    });
  }

  // Pick top doc per folder first
  const selectedDocs: ManifestDocItem[] = [];
  const selectedSlugs = new Set<string>();

  for (const folder of folderNames) {
    const topDoc = docsByFolder[folder][0];
    if (topDoc) {
      selectedDocs.push(topDoc);
      selectedSlugs.add(topDoc.slug);
    }
  }

  // Sort initial folder leads by order
  selectedDocs.sort((a, b) => {
    const orderA = a.frontmatter?.order ?? 999;
    const orderB = b.frontmatter?.order ?? 999;
    return orderA - orderB;
  });

  // If less than 5 items, backfill from the first/primary folder (e.g. "developer")
  if (selectedDocs.length < 5 && folderNames.length > 0) {
    // Find folder with the highest priority top doc
    const primaryFolder = folderNames.sort((a, b) => {
      const orderA = docsByFolder[a][0]?.frontmatter?.order ?? 999;
      const orderB = docsByFolder[b][0]?.frontmatter?.order ?? 999;
      return orderA - orderB;
    })[0];

    const primaryDocs = docsByFolder[primaryFolder] || [];
    for (const doc of primaryDocs) {
      if (selectedDocs.length >= 5) break;
      if (!selectedSlugs.has(doc.slug)) {
        selectedDocs.push(doc);
        selectedSlugs.add(doc.slug);
      }
    }
  }

  const finalDocs = selectedDocs.slice(0, 5);

  return (
    <div className={`space-y-3 ${className}`}>
      <h4 className="text-xs font-bold text-slate-900 dark:text-slate-200 uppercase tracking-wider">
        {title}
      </h4>
      {finalDocs.length > 0 ? (
        <ul className="space-y-2 text-xs sm:text-sm">
          {finalDocs.map((doc) => {
            const displayTitle = doc.frontmatter?.title || doc.slug;
            return (
              <li key={doc.slug}>
                <Link
                  href={`/${doc.slug}`}
                  target="_self"
                  onClick={handleLinkClick}
                  className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
                >
                  <span>{displayTitle}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-xs text-slate-400 dark:text-slate-500">No links found</p>
      )}
    </div>
  );
}
