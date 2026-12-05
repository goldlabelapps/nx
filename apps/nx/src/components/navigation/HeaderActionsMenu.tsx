"use client";

import React, { useState } from "react";
import { Settings } from "lucide-react";
import { SettingsDialog } from "@/components/dialogs";
import { cn } from "@/lib/utils";

export interface HeaderActionsMenuProps {
  isAuthenticated?: boolean;
  user?: { photoURL?: string | null; displayName?: string | null; email?: string | null } | null;
  onSignOut?: () => void;
}

/** Settings icon button that opens a dialog for Account Settings, Appearance, and Forget Me reset. */
export function HeaderActionsMenu({ isAuthenticated, user, onSignOut }: HeaderActionsMenuProps) {
  void user;
  void onSignOut;
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-label="Settings"
        title="Settings"
        className={cn(
          "inline-flex items-center justify-center h-9 w-9 rounded-full text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer",
          isOpen && "bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white"
        )}
      >
        <Settings className="h-4 w-4" aria-hidden="true" />
      </button>

      {isOpen && (
        <SettingsDialog
          open={isOpen}
          onClose={() => setIsOpen(false)}
          isAuthenticated={isAuthenticated}
        />
      )}
    </>
  );
}

