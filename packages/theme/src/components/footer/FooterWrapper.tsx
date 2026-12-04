"use client";

import React from "react";
import { usePathname } from "next/navigation";

export interface FooterWrapperProps {
  children: React.ReactNode;
  hidePrefixes?: string[];
  hideMatcher?: (pathname: string | null) => boolean;
}

export function FooterWrapper({
  children,
  hidePrefixes = ["/godmode"],
  hideMatcher,
}: FooterWrapperProps) {
  const pathname = usePathname();

  if (pathname) {
    if (hidePrefixes.some((prefix) => pathname.startsWith(prefix))) {
      return null;
    }
    if (hideMatcher && hideMatcher(pathname)) {
      return null;
    }
  }

  return <>{children}</>;
}
