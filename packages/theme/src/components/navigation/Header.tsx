"use client";

import React, { useState, useEffect } from "react";
import { AppRouterLink as Link } from "@goldlabelapps/uberedux";
import { useSiteConfig } from "../../context/ConfigContext";
import { LogoContextMenu } from "./LogoContextMenu";
import { DropdownMenu } from "./DropdownMenu";
import { LayoutActions } from "./LayoutActions";
import { cn } from "../../lib/utils";

export interface HeaderProps {
  className?: string;
  leftSlot?: React.ReactNode;
  rightSlot?: React.ReactNode;
  extraActions?: React.ReactNode;
}

export function Header({
  className,
  leftSlot,
  rightSlot,
  extraActions,
}: HeaderProps) {
  const siteConfig = useSiteConfig();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed top-0 inset-x-0 z-50 transition-all duration-300",
        scrolled || mobileMenuOpen
          ? "bg-white/95 backdrop-blur-xl border-b border-slate-200/80 shadow-sm py-2.5"
          : "bg-transparent py-4",
        className
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <LogoContextMenu />
          {leftSlot}

          <nav className="hidden md:flex items-center gap-1">
            {siteConfig.navigation.links.map((item, idx) => {
              if (item.dropdown && item.dropdown.length > 0) {
                return <DropdownMenu key={idx} item={item} />;
              }

              return (
                <Link
                  key={idx}
                  href={item.href || "#"}
                  target={item.external ? "_blank" : undefined}
                  rel={item.external ? "noreferrer" : undefined}
                  className="px-3.5 py-1.5 text-sm font-medium text-slate-600 hover:text-[#15803D] hover:bg-slate-100/80 rounded-full transition-colors"
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          {rightSlot}
          <LayoutActions
            mobileMenuOpen={mobileMenuOpen}
            setMobileMenuOpen={setMobileMenuOpen}
            extraActions={extraActions}
          />
        </div>
      </div>
    </header>
  );
}
