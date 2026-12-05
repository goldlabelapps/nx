"use client";

import React from "react";
import { AppRouterLink as Link } from "@goldlabelapps/uberedux";
import { Home, ChevronRight } from "lucide-react";
import { cn } from "../../lib/utils";

export interface MarkdownBreadcrumbItem {
  label: string;
  href: string;
  isLast?: boolean;
}

export interface MarkdownBreadcrumbsProps {
  items: MarkdownBreadcrumbItem[];
  homeHref?: string;
  homeLabel?: string;
  className?: string;
}

export function MarkdownBreadcrumbs({
  items,
  homeHref = "/",
  homeLabel = "Home",
  className,
}: MarkdownBreadcrumbsProps) {
  if (!items) return null;

  return (
    <nav
      aria-label="Breadcrumb"
      className={cn(
        "flex items-center gap-2 text-xs sm:text-sm text-slate-500 overflow-x-auto no-scrollbar whitespace-nowrap py-1",
        className
      )}
    >
      <Link
        href={homeHref}
        className="hover:text-[#0f172a] transition-colors flex items-center gap-1 font-medium shrink-0"
      >
        <Home className="h-3.5 w-3.5" />
        <span>{homeLabel}</span>
      </Link>
      {items.map((item, idx) => {
        const isLastItem = item.isLast ?? idx === items.length - 1;
        return (
          <React.Fragment key={idx}>
            <ChevronRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            {isLastItem ? (
              <span className="font-semibold text-slate-900 truncate shrink-0">
                {item.label}
              </span>
            ) : (
              <Link
                href={item.href}
                className="hover:text-[#0f172a] transition-colors text-slate-600 font-medium shrink-0"
              >
                {item.label}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}

export { MarkdownBreadcrumbs as MarkdownBreadcrumb };

