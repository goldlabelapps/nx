"use client";

import React from "react";
import { AppRouterLink as Link } from "@goldlabelapps/uberedux";

export interface FeaturedCardProps {
  categoryTag?: string;
  badge?: string;
  title: string;
  description: string;
  imageUrl?: string;
  imageAlt?: string;
  href: string;
  readMoreLabel?: string;
  className?: string;
}

export function FeaturedCard({
  categoryTag = "Career / AI / Antigravity Overview",
  badge = "Featured",
  title,
  description,
  imageUrl: _imageUrl,
  imageAlt: _imageAlt,
  href,
  readMoreLabel = "Read more",
  className = "",
}: FeaturedCardProps) {
  return (
    <Link
      href={href}
      className={`block mt-6 mb-4 max-w-2xl w-full text-left bg-white/90 dark:bg-slate-900/90 backdrop-blur-md p-4 sm:p-5 rounded-2xl sm:rounded-3xl border-2 border-pink-500 dark:border-pink-500 shadow-xl shadow-pink-500/10 relative z-20 transition-all hover:border-pink-600 dark:hover:border-pink-400 cursor-pointer group ${className}`}
    >
      <div className="flex flex-col sm:flex-row items-stretch gap-4 sm:gap-5">


        {/* Card Content */}
        <div className="flex-1 min-w-0 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              {categoryTag && (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wide bg-[#15868F]/10 text-[#136E75] dark:bg-[#15868F]/20 dark:text-[#17A1AC]">
                  {categoryTag}
                </span>
              )}
              {badge && (
                <span className="text-[11px] text-pink-600 dark:text-pink-400 font-semibold uppercase tracking-wider">
                  {badge}
                </span>
              )}
            </div>

            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mb-1.5 leading-snug group-hover:text-[#136E75] dark:group-hover:text-[#17A1AC] transition-colors">
              {title}
            </h2>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
              {description}
            </p>
          </div>

          <div className="flex items-center justify-end pt-3 mt-3 border-t border-slate-100 dark:border-slate-800/80">
            <span
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#136E75] dark:text-[#17A1AC] group-hover:underline bg-[#15868F]/10 dark:bg-[#15868F]/20 px-3 py-1.5 rounded-lg transition-all group-hover:bg-[#15868F]/20 dark:group-hover:bg-[#15868F]/30"
            >
              <span>{readMoreLabel}</span>
              <span className="group-hover:translate-x-0.5 transition-transform">&rarr;</span>
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
