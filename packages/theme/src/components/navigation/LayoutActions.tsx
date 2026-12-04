"use client";

import React from "react";
import { LayoutDashboard, ExternalLink } from "lucide-react";
import { useSiteConfig } from "../../context/ConfigContext";
import { ShareMenu } from "./ShareMenu";
import { MobileMenu } from "./MobileMenu";
import { Button } from "../ui/Button";
import { cn } from "../../lib/utils";

export interface LayoutActionsProps {
  mobileMenuOpen: boolean;
  setMobileMenuOpen: React.Dispatch<React.SetStateAction<boolean>>;
  className?: string;
  extraActions?: React.ReactNode;
}

export function LayoutActions({
  mobileMenuOpen,
  setMobileMenuOpen,
  className,
  extraActions,
}: LayoutActionsProps) {
  const siteConfig = useSiteConfig();

  return (
    <div
      className={cn(
        "flex items-center gap-2.5 sm:gap-3",
        className
      )}
    >
      {extraActions}
      <ShareMenu />

      {siteConfig.navigation.remoteControlBadge?.enabled && (
        <a
          href={siteConfig.navigation.remoteControlBadge.href}
          target="_blank"
          rel="noopener noreferrer"
          title={siteConfig.navigation.remoteControlBadge.tooltip}
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold text-slate-700 bg-slate-100/80 hover:bg-[#012867]/[0.08] hover:text-[#012867] border border-slate-200/80 transition-colors"
        >
          <LayoutDashboard className="h-3.5 w-3.5 text-slate-500" />
          <span>{siteConfig.navigation.remoteControlBadge.label}</span>
          <ExternalLink className="h-3 w-3 text-slate-400" />
        </a>
      )}

      <Button
        href={siteConfig.navigation.primaryCta.href}
        variant="primary"
        size="sm"
        icon={siteConfig.navigation.primaryCta.icon}
        iconPosition="right"
        className="shadow-sm shadow-[#012867]/20 font-bold bg-[#012867] hover:bg-[#011f52] text-white"
      >
        <span>{siteConfig.navigation.primaryCta.label}</span>
      </Button>

      <MobileMenu
        isOpen={mobileMenuOpen}
        onToggle={() => setMobileMenuOpen((prev) => !prev)}
        onClose={() => setMobileMenuOpen(false)}
      />

      {(() => {
        const cta = siteConfig.navigation?.headerCTA || siteConfig.headerCTA;
        if (!cta?.label || !cta?.route) return null;

        return (
          <Button
            href={cta.route}
            variant="primary"
            size="sm"
            className="shadow-sm shadow-[#012867]/20 font-bold bg-[#012867] hover:bg-[#011f52] text-white"
          >
            <span>{cta.label}</span>
          </Button>
        );
      })()}
    </div>
  );
}
