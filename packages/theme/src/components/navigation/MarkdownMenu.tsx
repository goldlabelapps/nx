"use client";

import React from "react";
import { AppRouterLink as Link } from "@goldlabelapps/uberedux";
import { BookOpen } from "lucide-react";
import type { MarkdownMeta } from "../../types";

export interface MarkdownMenuProps {
  guides?: MarkdownMeta[];
  markdownItems?: MarkdownMeta[];
  currentGuide?: MarkdownMeta;
  currentMarkdown?: MarkdownMeta;
  title?: string;
  basePath?: string;
}

export function MarkdownMenu({
  guides,
  markdownItems,
  currentGuide,
  currentMarkdown,
  title = "Markdown Docs",
  basePath = "/how-to",
}: MarkdownMenuProps) {
  const items = markdownItems || guides || [];
  const activeItem = currentMarkdown || currentGuide;
  return (
    <div className="p-4 rounded-2xl bg-slate-50 border border-red-500">
      <div className="flex items-center gap-2 mb-4 text-[#012867] font-bold text-sm">
        <BookOpen className="h-4 w-4" />
        <span>{title}</span>
      </div>
      <ul className="space-y-1">
        {items.map((g) => {
          const isActive = activeItem?.slug === g.slug;
          return (
            <li key={g.slug}>
              <Link
                href={`${basePath}${g.slug === "/" ? "" : g.slug}`}
                className={`block px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                  isActive
                    ? "bg-slate-200 text-[#012867]"
                    : "text-slate-700 hover:bg-slate-200/70"
                }`}
              >
                {g.title}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
