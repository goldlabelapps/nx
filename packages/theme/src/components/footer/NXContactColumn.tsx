"use client";

import React from "react";
import { AppRouterLink as Link, setUbereduxKey, useDispatch } from "@goldlabelapps/uberedux";

export interface ContactLinkItem {
  label: string;
  href: string;
  external?: boolean;
}

export const DEFAULT_CONTACT_LINKS: ContactLinkItem[] = [
  { label: "Email", href: "/contact", external: false },
  { label: "WhatsApp", href: "/contact", external: false },
];

export interface NXContactColumnProps {
  links?: ContactLinkItem[];
  title?: string;
  className?: string;
}

export function NXContactColumn({
  links = [],
  title = "Contact",
  className = "",
}: NXContactColumnProps) {
  let dispatch: ReturnType<typeof useDispatch> | null = null;
  try {
    dispatch = useDispatch();
  } catch {
    // Redux context not available
  }

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
      return;
    }
    if (dispatch) {
      dispatch(setUbereduxKey({ key: "waiting", value: true }));
      dispatch(setUbereduxKey({ key: "loadingOverlay", value: true }));
      dispatch(setUbereduxKey({ key: "navigation.isNavigating", value: true }));
    }
  };

  const contactItems = (links && links.length > 0 ? links : DEFAULT_CONTACT_LINKS).slice(0, 5);

  return (
    <div className={`space-y-3 ${className}`}>
      <h4 className="text-xs font-bold text-slate-900 dark:text-slate-200 uppercase tracking-wider">
        {title}
      </h4>
      {contactItems.length > 0 ? (
        <ul className="space-y-2 text-xs sm:text-sm">
          {contactItems.map((item, idx) => {
            const isExternal = item.external || item.href.startsWith("http") || item.href.startsWith("mailto");

            return (
              <li key={idx}>
                {isExternal ? (
                  <a
                    href={item.href}
                    target={item.href.startsWith("http") ? "_blank" : undefined}
                    rel={item.href.startsWith("http") ? "noopener noreferrer" : undefined}
                    className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
                  >
                    <span>{item.label}</span>
                  </a>
                ) : (
                  <Link
                    href={item.href}
                    target="_self"
                    onClick={handleLinkClick}
                    className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
                  >
                    <span>{item.label}</span>
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-xs text-slate-400 dark:text-slate-500">No contact details</p>
      )}
    </div>
  );
}
