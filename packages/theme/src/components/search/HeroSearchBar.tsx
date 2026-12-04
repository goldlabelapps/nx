"use client";

import React from "react";
import { Search, X } from "lucide-react";
import { CleverText } from "@goldlabelapps/flash";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { ParticleCanvas } from "../hero/ParticleCanvas";
import { useSearch, UseSearchOptions } from "./useSearch";
import { SearchResultsList } from "./SearchResultsList";
import { FeaturedCard } from "../showcase/FeaturedCard";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface HeroSearchBarProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  guides?: any[];
  searchOptions?: UseSearchOptions;
  founderName?: string;
  founderTitle?: string;
  founderTagline?: string;
  tags?: Array<{ name: string; slug: string }>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  antigravityGuide?: any;
  className?: string;
}

export function HeroSearchBar({
  guides = [],
  searchOptions,
  founderName: _founderName = "Wei Zang",
  founderTitle = "Creator & Author",
  founderTagline: _founderTagline = "Building next-generation digital products & multi-platform architectures.",
  tags = [],
  antigravityGuide,
  className,
}: HeroSearchBarProps) {
  const mergedSearchOptions: UseSearchOptions = {
    initialGuides: guides,
    ...searchOptions,
  };

  const { query, setQuery, searchResults, hasResults } = useSearch(mergedSearchOptions);

  const searchContainerRef = React.useRef<HTMLDivElement>(null);

  const handleTagClick = (label: string) => {
    setQuery(label);
    if (searchContainerRef.current?.scrollIntoView) {
      searchContainerRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  return (
    <section className={cn("relative z-30 flex flex-col items-center justify-center pt-0 pb-6 w-full", className)}>
      {/* Background Interactive Particle Canvas */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-0">
        <ParticleCanvas />
      </div>

      <div className="relative z-20 w-full max-w-4xl mx-auto px-4 flex flex-col items-center text-center">
        {/* Main Headline */}
        <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white max-w-3xl leading-tight mb-1">
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#85580C] via-[#9E6E17] to-[#784E07] dark:from-[#F1D57A] dark:via-[#C09F52] dark:to-[#E6CA65] font-bold">
            <CleverText
              text={founderTitle}
              speed={40}
              style={{ fontFamily: "inherit", display: "inline" }}
            />
          </span>
        </h1>

        {/* Surfaced Antigravity Short Overview */}
        {antigravityGuide && (
          <FeaturedCard
            categoryTag="Career / AI / Antigravity Overview"
            badge="Featured"
            title={antigravityGuide.title || "Building Next.js Apps with Agentic AI & Google Antigravity"}
            description={antigravityGuide.description || "Software development has transformed from manually typing boilerplate code into steering high-autonomy agentic systems. Discover our workflow for shipping Next.js apps with automated monorepos and static site pipelines."}
            href={antigravityGuide.slug || "/career/ai/antigravity"}
            readMoreLabel="Read more"
          />
        )}

        {/* Prominent Search Input */}
        <div ref={searchContainerRef} className="w-full max-w-[340px] mt-1 mb-2 sm:mb-3 relative z-20 scroll-mt-24 sm:scroll-mt-28">
          <div className="relative flex items-center shadow-xl rounded-2xl overflow-hidden bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-2 border-indigo-500/30 focus-within:border-indigo-600 focus-within:ring-4 focus-within:ring-indigo-500/20 transition-all">
            <div className="pl-4 text-indigo-500 dark:text-indigo-400">
              <Search className="w-5 h-5" />
            </div>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search experience..."
              className="w-full py-3 px-3 text-sm sm:text-base bg-transparent text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none"
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                className="pr-4 text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors"
                aria-label="Clear search query"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Popular Quick Tag Pills */}
          {!query && tags.length > 0 && (
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              <span className="text-xs text-slate-400 dark:text-slate-500 self-center mr-1 font-medium">Try:</span>
              {tags
                .filter((t) => t.name !== "FastAPI" && t.name !== "Supabase" && t.name !== "Firebase")
                .slice(0, 6)
                .map((tag) => {
                  const label = tag.slug === "flash" ? "Flash" : tag.name;
                  return (
                    <button
                      key={tag.slug}
                      onClick={() => handleTagClick(label)}
                      className="px-3 py-1 text-xs font-medium rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 hover:border-slate-300 dark:hover:border-slate-600 transition-all shadow-sm cursor-pointer"
                    >
                      {label}
                    </button>
                  );
                })}
            </div>
          )}

          {/* Instant Search Results Overlay */}
          {query.trim() && (
            <div className="absolute top-full left-0 right-0 mt-4 p-4 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 text-left max-h-[70vh] overflow-y-auto z-50">
              <SearchResultsList
                query={query}
                searchResults={searchResults}
                hasResults={hasResults}
                onSelectResult={() => setQuery("")}
                allTags={tags}
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
