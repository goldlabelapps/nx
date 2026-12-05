"use client";

import React from "react";
import { AppRouterLink as Link } from "@goldlabelapps/uberedux";
import { ArrowRight, Tag, Briefcase, BookOpen, Video, Layers } from "lucide-react";
import { SearchResultsData, HighlightText, getContentSnippet } from "./useSearch";

export interface SearchResultsListProps {
  query: string;
  searchResults: SearchResultsData;
  hasResults: boolean;
  onSelectResult?: () => void;
  allTags?: Array<{ name: string; slug: string }>;
}

export function SearchResultsList({
  query,
  searchResults,
  hasResults,
  onSelectResult,
  allTags = [],
}: SearchResultsListProps) {
  if (!query.trim()) return null;

  if (!hasResults) {
    return (
      <div className="p-6 text-center text-slate-500 dark:text-slate-400">
        No exact matches for &quot;{query}&quot;. Try searching for <i>Next.js</i>, <i>React</i>, <i>Flash</i>, or <i>Agentic AI</i>.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Guide & Documentation Matches */}
      {searchResults.guides.length > 0 && (
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-2 flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5" />
            ({searchResults.guides.length}) Results
          </div>
          <div className="space-y-2">
            {searchResults.guides.map((guide) => (
              <Link
                key={guide.cleanSlug}
                href={guide.cleanSlug === "index" ? "/" : `/${guide.cleanSlug}`}
                onClick={onSelectResult}
                className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 border border-slate-100 dark:border-slate-800 transition-all flex items-center justify-between group cursor-pointer"
              >
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white text-sm group-hover:text-indigo-600 dark:group-hover:text-indigo-400 flex items-center gap-2">
                    <span>
                      <HighlightText text={guide.title} query={query} />
                    </span>
                    {guide.category && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 font-medium">
                        {guide.category}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                    <HighlightText
                      text={getContentSnippet(guide.description || "", query)}
                      query={query}
                    />
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 group-hover:translate-x-0.5 transition-all flex-shrink-0 ml-3" />
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Feature Matches */}
      {searchResults.features.length > 0 && (
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-2 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5" />
            Features ({searchResults.features.length})
          </div>
          <div className="space-y-2">
            {searchResults.features.map((feature, idx) => (
              <Link
                key={feature.title || idx}
                href="/features"
                onClick={onSelectResult}
                className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 border border-slate-100 dark:border-slate-800 transition-all flex items-center justify-between group cursor-pointer"
              >
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white text-sm group-hover:text-indigo-600 dark:group-hover:text-indigo-400 flex items-center gap-2">
                    <span>
                      <HighlightText text={feature.title} query={query} />
                    </span>
                    {feature.tag && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-900/60 text-purple-700 dark:text-purple-300 font-medium">
                        {feature.tag}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                    <HighlightText
                      text={getContentSnippet(feature.description || "", query)}
                      query={query}
                    />
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 group-hover:translate-x-0.5 transition-all flex-shrink-0 ml-3" />
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Video Matches */}
      {searchResults.videos.length > 0 && (
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-2 flex items-center gap-1.5">
            <Video className="w-3.5 h-3.5" />
            Videos ({searchResults.videos.length})
          </div>
          <div className="space-y-2">
            {searchResults.videos.map((video, idx) => (
              <Link
                key={video.title || idx}
                href="/demos"
                onClick={onSelectResult}
                className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 border border-slate-100 dark:border-slate-800 transition-all flex items-center justify-between group cursor-pointer"
              >
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white text-sm group-hover:text-indigo-600 dark:group-hover:text-indigo-400 flex items-center gap-2">
                    <span>
                      <HighlightText text={video.title} query={query} />
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                    <HighlightText
                      text={getContentSnippet(video.tagline || video.description || "", query)}
                      query={query}
                    />
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 group-hover:translate-x-0.5 transition-all flex-shrink-0 ml-3" />
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Tag Matches */}
      {searchResults.tags.length > 0 && (
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-2 flex items-center gap-1.5">
            <Tag className="w-3.5 h-3.5" />
            Skills & Topics ({searchResults.tags.length})
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {searchResults.tags.map((tag) => (
              <Link
                key={tag.slug}
                href={`/tag/${tag.slug}`}
                onClick={onSelectResult}
                className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 border border-slate-100 dark:border-slate-800 transition-all flex items-center justify-between group cursor-pointer"
              >
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white text-sm group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                    <HighlightText text={tag.name} query={query} />
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                    <HighlightText text={tag.description} query={query} />
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 group-hover:translate-x-0.5 transition-all flex-shrink-0 ml-2" />
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Role Matches */}
      {searchResults.roles.length > 0 && (
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-2 flex items-center gap-1.5">
            <Briefcase className="w-3.5 h-3.5" />
            Experience ({searchResults.roles.length})
          </div>
          <div className="space-y-2">
            {searchResults.roles.map((role) => {
              const availableTags = allTags.length > 0 ? allTags : searchResults.tags;
              const matchingTag = availableTags.find((t) =>
                role.skills?.some((s: string) => s.toLowerCase() === t.name.toLowerCase())
              );
              const targetUrl = matchingTag ? `/tag/${matchingTag.slug}` : `/tag/${role.eraId || "experience"}`;

              return (
                <Link
                  key={role.id}
                  href={targetUrl}
                  onClick={onSelectResult}
                  className="block p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 border border-slate-100 dark:border-slate-800 transition-all group cursor-pointer"
                >
                  <div className="flex justify-between items-start">
                    <span className="font-bold text-slate-900 dark:text-white text-sm group-hover:text-indigo-600 dark:group-hover:text-indigo-400 flex items-center gap-1.5">
                      <span>
                        <HighlightText text={role.title} query={query} />
                      </span>
                      <span className="text-slate-400 font-normal">@</span>
                      <span className="text-slate-700 dark:text-slate-300">
                        <HighlightText text={role.company} query={query} />
                      </span>
                    </span>
                    {role.period && (
                      <span className="text-[11px] text-slate-400 font-mono">{role.period}</span>
                    )}
                  </div>
                  {role.summary && (
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 line-clamp-2">
                      <HighlightText
                        text={getContentSnippet(role.summary, query, 140)}
                        query={query}
                      />
                    </p>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
