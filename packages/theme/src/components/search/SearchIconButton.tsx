"use client";

import React, { useState } from "react";
import { Search } from "lucide-react";
import { cn } from "../../lib/utils";
import { SearchDialog, SearchDialogProps } from "./SearchDialog";

export interface SearchIconButtonProps extends Omit<SearchDialogProps, "isOpen" | "onClose"> {
  className?: string;
  iconClassName?: string;
  ariaLabel?: string;
  title?: string;
  buttonClassName?: string;
}

export function SearchIconButton({
  className,
  iconClassName = "h-4 w-4",
  ariaLabel = "Search",
  title = "Search (Cmd+K)",
  buttonClassName,
  ...dialogProps
}: SearchIconButtonProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-label={ariaLabel}
        title={title}
        className={cn(
          "inline-flex items-center justify-center h-9 w-9 rounded-full text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer",
          isOpen && "bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white",
          className,
          buttonClassName
        )}
      >
        <Search className={iconClassName} aria-hidden="true" />
      </button>

      <SearchDialog
        {...dialogProps}
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        renderTrigger={false}
      />
    </>
  );
}
