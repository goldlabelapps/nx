"use client";

import React from "react";
import { AppRouterLink as Link } from "@goldlabelapps/uberedux";
import { ShareMenu } from "./ShareMenu";
import { HeaderActionsMenu } from "./HeaderActionsMenu";
import { MobileMenu } from "./MobileMenu";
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
  return (
    <div
      className={cn(
        "flex items-center gap-2 sm:gap-3",
        className
      )}
    >
      {/* Share Action */}
      <ShareMenu />

      {/* Settings menu dialog */}
      <HeaderActionsMenu />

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
            className="inline-flex items-center justify-center font-bold px-3.5 py-1.5 text-xs sm:text-sm gap-1.5 bg-[#15803D] hover:bg-[#166534] text-white rounded-full shadow-sm shadow-[#15803D]/20 transition-all duration-200 cursor-pointer select-none whitespace-nowrap shrink-0"
          >
            <span>{cta.label}</span>
          </Link>
        );
      })()}
    </div>
  );
}

