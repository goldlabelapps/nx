"use client";

import React, { useState } from "react";
import { AppRouterLink as Link } from "@goldlabelapps/uberedux";
import { ShareMenu } from "./ShareMenu";
import { HeaderActionsMenu } from "./HeaderActionsMenu";
import { MobileMenu } from "./MobileMenu";
import { ChevronsLeft } from "lucide-react";
import { siteConfig } from "@/lib/nxConfig";
import { cn } from "@/lib/utils";

export interface LayoutActionsProps {
  mobileMenuOpen: boolean;
  setMobileMenuOpen: React.Dispatch<React.SetStateAction<boolean>>;
  className?: string;
}

export function LayoutActions({
  mobileMenuOpen,
  setMobileMenuOpen,
  className,
}: LayoutActionsProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div
      className={cn(
        "flex items-center gap-2 sm:gap-3",
        className
      )}
    >
      {/* Revealed header actions menu when menuOpen is true */}
      {menuOpen && (
        <div className="flex items-center gap-2 transition-all">
          {/* Instant Search Dialog (temporarily removed) */}
          {/* <SearchDialog /> */}

          {/* Share Action */}
          <ShareMenu />

          {/* Settings menu dialog */}
          <HeaderActionsMenu />
        </div>
      )}

      {/* Action Menu Toggle (always visible) */}
      <button
        type="button"
        onClick={() => setMenuOpen((prev) => !prev)}
        title="Toggle menu"
        aria-label="Toggle menu"
        aria-expanded={menuOpen}
        className={cn(
          "relative h-8 w-8 md:h-9 md:w-9 rounded-full overflow-hidden hover:opacity-80 transition-opacity focus:outline-none focus:ring-2 focus:ring-slate-400 shrink-0 bg-slate-100 dark:bg-slate-800 flex items-center justify-center border border-slate-200 dark:border-slate-700 cursor-pointer",
          menuOpen && "ring-2 ring-slate-400 dark:ring-slate-500"
        )}
      >
        <ChevronsLeft
          className={cn(
            "h-4 w-4 md:h-5 md:w-5 text-slate-600 dark:text-slate-300 transition-transform duration-200",
            menuOpen && "rotate-180"
          )}
          aria-hidden="true"
        />
      </button>

      {/* Mobile Menu Trigger */}
      <MobileMenu
        isOpen={mobileMenuOpen}
        onToggle={() => setMobileMenuOpen((prev) => !prev)}
        onClose={() => setMobileMenuOpen(false)}
      />

      {/* headerCTA (furthest right of the navbar, after both menu buttons) */}
      {(() => {
        const cta =
          siteConfig.navigation?.headerCTA ||
          (siteConfig as unknown as { headerCTA?: { label?: string; route?: string } }).headerCTA;
        if (!cta?.label || !cta?.route) return null;

        return (
          <Link
            href={cta.route}
            className="inline-flex items-center justify-center font-bold px-3.5 py-1.5 text-xs sm:text-sm gap-1.5 bg-[#012867] hover:bg-[#011f52] text-white rounded-full shadow-sm shadow-[#012867]/20 transition-all duration-200 cursor-pointer select-none whitespace-nowrap shrink-0"
          >
            <span>{cta.label}</span>
          </Link>
        );
      })()}
    </div>
  );
}

