"use client";

import React, { useEffect, useState } from "react";
import { AppRouterLink as Link, setUbereduxKey, useDispatch } from "@goldlabelapps/uberedux";

export interface LiveApp {
  name?: string;
  label?: string;
  href?: string;
  description?: string;
  dev?: {
    url: string;
  };
  prod?: {
    url: string;
  };
}

export const DEFAULT_LIVE_APPS: LiveApp[] = [
  {
    label: "NX°",
    dev: { url: "http://localhost:4525" },
    prod: { url: "https://nx.goldlabel.pro" },
  },
  {
    label: "Goldlabel",
    dev: { url: "http://localhost:4505" },
    prod: { url: "https://goldlabel.pro" },
  },
  {
    label: "Wei Zang",
    dev: { url: "http://localhost:4510" },
    prod: { url: "https://notheretofuckspiders.art" },
  },
  {
    label: "GPXRoute",
    dev: { url: "http://localhost:4520" },
    prod: { url: "https://gpxroute.pro" },
  },
  {
    label: "Listingslab",
    dev: { url: "http://localhost:4530" },
    prod: { url: "https://listingslab.com" },
  },
  {
    label: "Dementia",
    dev: { url: "http://localhost:3008" },
    prod: { url: "https://dementia.goldlabel.pro" },
  },
];

export interface NXLiveAppsProps {
  apps?: LiveApp[];
  title?: string;
  className?: string;
}

export function isDevEnvironment(hostname?: string): boolean {
  if (typeof window !== "undefined") {
    const host = hostname ?? window.location.hostname;
    return host === "localhost" || host === "127.0.0.1" || host.endsWith(".local");
  }
  return process.env.NODE_ENV === "development";
}

export function isCurrentApp(app: LiveApp, currentOrigin?: string): boolean {
  if (!currentOrigin) return false;
  const normOrigin = currentOrigin.replace(/\/$/, "").toLowerCase();

  const urls = [app.dev?.url, app.prod?.url, app.href].filter(Boolean) as string[];

  return urls.some((u) => u.replace(/\/$/, "").toLowerCase() === normOrigin);
}

export function NXLiveApps({
  apps = DEFAULT_LIVE_APPS,
  title = "Apps",
  className = "",
}: NXLiveAppsProps) {
  let dispatch: ReturnType<typeof useDispatch> | null = null;
  try {
    dispatch = useDispatch();
  } catch {
    // Redux context not available
  }

  const [isDev, setIsDev] = useState<boolean>(() => isDevEnvironment());
  const [currentOrigin, setCurrentOrigin] = useState<string>("");

  useEffect(() => {
    setIsDev(isDevEnvironment());
    if (typeof window !== "undefined") {
      setCurrentOrigin(window.location.origin);
    }
  }, []);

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

  const visibleApps = apps.filter((app) => !isCurrentApp(app, currentOrigin));

  return (
    <div className={`space-y-3 ${className}`}>
      <h4 className="text-xs font-bold text-slate-900 dark:text-slate-200 uppercase tracking-wider">
        {title}
      </h4>
      <ul className="space-y-2 text-xs sm:text-sm">
        {visibleApps.map((app, idx) => {
          const appName = app.label || app.name || "";
          const targetUrl =
            (isDev ? app.dev?.url : app.prod?.url) ||
            app.href ||
            app.prod?.url ||
            app.dev?.url ||
            "#";

          return (
            <li key={idx}>
              <Link
                href={targetUrl}
                target="_self"
                onClick={handleLinkClick}
                className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                <span>{appName}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}



