"use client";

import React from "react";
import type { GuideMeta } from "../../types";
import { MarkdownMenu } from "../navigation/MarkdownMenu";

export interface StandardProps {
  guides: GuideMeta[];
  currentGuide?: GuideMeta;
  children: React.ReactNode;
}

export type StandardLayoutProps = StandardProps;

export function Standard({
  guides,
  currentGuide,
  children,
}: StandardProps) {
  return (
    <div className="min-h-screen pt-28 pb-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <aside className="lg:col-span-3 space-y-4">
            <MarkdownMenu guides={guides} currentGuide={currentGuide} />
          </aside>
          <main className="lg:col-span-9">{children}</main>
        </div>
      </div>
    </div>
  );
}

export { Standard as StandardLayout };

