"use client";
import React, { useState, useEffect } from "react";
import { AppRouterLink as Link } from "@goldlabelapps/uberedux";
import { useSearchParams, usePathname } from "next/navigation";
import { siteConfig } from "@/lib/nxConfig";
import { LogoContextMenu } from "./LogoContextMenu";
import { DropdownMenu } from "./DropdownMenu";
import { LayoutActions } from "./LayoutActions";
import { cn } from "@/lib/utils";

export interface HeaderProps {
  iconOnly?: boolean;
}

export function Header({ iconOnly = false }: HeaderProps = {}) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const showFreshVisitorBanner = searchParams.get("reset") === "true";


  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (pathname?.startsWith("/godmode")) {
    return null;
  }

  return (
    <header
      className={cn(
        "fixed inset-x-0 z-50 transition-all duration-300",
        showFreshVisitorBanner ? "top-20 sm:top-12" : "top-0",
        scrolled || mobileMenuOpen
          ? "bg-white/95 backdrop-blur-xl border-b border-slate-200/80 shadow-sm py-2.5"
          : "bg-transparent py-4"
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* Left: Brand Logo */}
        <div className="flex items-center gap-8">
          <LogoContextMenu iconOnly={iconOnly} />

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1">
            {siteConfig.navigation.links.map((item, idx) => {
              if (item.dropdown && item.dropdown.length > 0) {
                return <DropdownMenu key={idx} item={item} />;
              }

              if (item.icon === "Github") {
                return (
                  <a
                    key={idx}
                    href={item.href || "https://github.com/goldlabelapps/nx"}
                    target={item.external ? "_blank" : undefined}
                    rel={item.external ? "noreferrer" : undefined}
                    title={item.label}
                    aria-label={item.label}
                    className="p-2 text-slate-600 hover:text-[#0f172a] hover:bg-slate-100/80 rounded-full transition-colors inline-flex items-center justify-center cursor-pointer"
                  >
                    <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
                      <path d="M12 1.5A10.5 10.5 0 0 0 8.68 22c.53.1.72-.23.72-.52v-1.8c-2.94.64-3.56-1.25-3.56-1.25-.48-1.2-1.17-1.52-1.17-1.52-.96-.65.07-.64.07-.64 1.06.08 1.62 1.08 1.62 1.08.94 1.6 2.47 1.14 3.07.87.1-.68.37-1.14.67-1.4-2.35-.27-4.82-1.17-4.82-5.22 0-1.15.42-2.08 1.08-2.82-.1-.27-.47-1.37.1-2.85 0 0 .9-.29 2.96 1.08a10.4 10.4 0 0 1 5.39 0c2.06-1.37 2.95-1.08 2.95-1.08.58 1.48.22 2.58.11 2.85.67.74 1.08 1.67 1.08 2.82 0 4.06-2.48 4.95-4.83 5.21.38.33.72.98.72 1.98v2.93c0 .29.19.63.73.52A10.5 10.5 0 0 0 12 1.5Z" />
                    </svg>
                  </a>
                );
              }

              return (
                <Link
                  key={idx}
                  href={item.href || "#"}
                  target={item.external ? "_blank" : undefined}
                  rel={item.external ? "noreferrer" : undefined}
                  className="px-3.5 py-1.5 text-sm font-medium text-slate-600 hover:text-[#0f172a] hover:bg-slate-100/80 rounded-full transition-colors"
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right Action CTAs */}
        <LayoutActions
          mobileMenuOpen={mobileMenuOpen}
          setMobileMenuOpen={setMobileMenuOpen}
        />
      </div>
    </header>
  );
}

