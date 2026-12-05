"use client";

import React from "react";
import { ExternalLink } from "lucide-react";

export interface SocialLinkItem {
  platform?: string;
  label?: string;
  href: string;
  external?: boolean;
}

export const DEFAULT_SOCIAL_LINKS: SocialLinkItem[] = [
  { label: "GitHub", href: "https://github.com/goldlabelapps", external: true },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/chris-dorward", external: true },
  { label: "Twitter / X", href: "https://x.com/goldlabelapps", external: true },
  { label: "YouTube", href: "https://www.youtube.com/@milkylackstoes", external: true },
  { label: "Instagram", href: "https://www.instagram.com/milkylackstoes/", external: true },
  { label: "Flickr", href: "https://www.flickr.com/photos/listingslab/", external: true },
];

export interface NXSocialColumnProps {
  links?: SocialLinkItem[];
  title?: string;
  className?: string;
}

export function NXSocialColumn({
  links = DEFAULT_SOCIAL_LINKS,
  title = "Social",
  className = "",
}: NXSocialColumnProps) {
  const socialItems = links || [];

  return (
    <div className={`space-y-3 ${className}`}>
      <h4 className="text-xs font-bold text-slate-900 dark:text-slate-200 uppercase tracking-wider">
        {title}
      </h4>
      {socialItems.length > 0 ? (
        <ul className="space-y-2 text-xs sm:text-sm">
          {socialItems.map((item, idx) => {
            const itemLabel = item.label || item.platform || "Social Link";
            const isExternal = item.external !== false;

            return (
              <li key={idx}>
                <a
                  href={item.href}
                  target={isExternal ? "_blank" : "_self"}
                  rel={isExternal ? "noopener noreferrer" : undefined}
                  className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
                >
                  <span>{itemLabel}</span>
                  {isExternal && <ExternalLink className="h-3 w-3 text-slate-400 dark:text-slate-500" />}
                </a>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-xs text-slate-400 dark:text-slate-500">No links available</p>
      )}
    </div>
  );
}
