"use client";

import React from "react";
import { Terminal } from "lucide-react";
import { cn } from "../../lib/utils";

export interface BashCommand {
  cmd: string;
  arg?: string;
  comment?: string;
  output?: string;
}

export interface BashProps {
  className?: string;
  title?: string;
  subtitle?: string;
  commands?: BashCommand[];
  children?: React.ReactNode;
}

const defaultCommands: BashCommand[] = [
  {
    cmd: "git clone",
    arg: "https://github.com/goldlabelapps/nx.git",
  },
  {
    cmd: "cd",
    arg: "nx-private/apps/nx",
  },
  {
    cmd: "pnpm install",
    comment: "# Install dependencies across all packages",
  },
  {
    cmd: "pnpm dev",
    output: "➜ Ready on http://localhost:4525",
  },
];

export function Bash({
  className,
  title = "Quick Start — bash",
  subtitle = "Fullstack Monorepo",
  commands,
  children,
}: BashProps) {
  const items = commands || defaultCommands;

  return (
    <div
      className={cn(
        "max-w-3xl mx-auto text-left rounded-2xl bg-slate-900/90 border border-slate-800 shadow-2xl overflow-hidden backdrop-blur-md",
        className
      )}
    >
      {/* Terminal Top Window Bar */}
      <div className="flex items-center justify-between px-4 py-3 bg-slate-950 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-rose-500/80 inline-block" />
          <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block" />
          <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block" />
          <span className="ml-2 text-xs font-mono text-slate-400 flex items-center gap-1.5">
            <Terminal className="h-3.5 w-3.5 text-cyan-400" />
            {title}
          </span>
        </div>
        {subtitle && (
          <span className="text-[11px] font-mono text-slate-500 uppercase tracking-wider">
            {subtitle}
          </span>
        )}
      </div>

      {/* Terminal Command Content */}
      <div className="p-5 font-mono text-xs sm:text-sm text-slate-300 space-y-3 bg-slate-950/70">
        {children ? (
          children
        ) : (
          items.map((item, index) => {
            const isLast = index === items.length - 1 && item.output;
            return (
              <div
                key={index}
                className={cn(
                  "flex items-center gap-2",
                  isLast && "pt-1 border-t border-slate-800/80"
                )}
              >
                <span className="text-cyan-400 select-none">$</span>
                <span className="text-emerald-400 font-semibold">{item.cmd}</span>
                {item.arg && <span className="text-slate-200">{item.arg}</span>}
                {item.comment && <span className="text-slate-400">{item.comment}</span>}
                {item.output && <span className="text-cyan-300">{item.output}</span>}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default Bash;
