"use client";

import React, { useState, useSyncExternalStore } from "react";
import { Settings, LogOut, Check, Palette, Sparkles, FileText, ChevronDown } from "lucide-react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button as MuiButton,
  IconButton,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from "@mui/material";
import { useTheme } from "@/context/ThemeContext";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { useIsGod } from "@/hooks/useIsGod";
import { useRouter } from "next/navigation";
import { useSiteManifest } from "@goldlabelapps/uberedux";

const emptySubscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export interface SettingsDialogProps {
  open: boolean;
  onClose: () => void;
  isAuthenticated?: boolean;
}

export function SettingsDialog({ open, onClose, isAuthenticated = false }: SettingsDialogProps) {
  const router = useRouter();
  const [confirmForgetOpen, setConfirmForgetOpen] = useState(false);
  const mounted = useSyncExternalStore(emptySubscribe, getClientSnapshot, getServerSnapshot);
  const { theme } = useTheme();
  const { isGod } = useIsGod();
  const { data: manifestData, isLoading: manifestLoading, isLoaded: manifestLoaded, error: manifestError } = useSiteManifest();


  const isDark = mounted && theme === "dark";
  const resetTitle = isAuthenticated ? "Sign Out & Clear Data" : "Reset App Data";
  const resetDescription = isAuthenticated
    ? "Sign out of your session and remove saved preferences and cached data from this device."
    : "Clear saved preferences and cached data from this device.";
  const resetAction = isAuthenticated ? "Sign out & clear" : "Reset app";
  const confirmTitle = isAuthenticated ? "Sign Out & Clear Data?" : "Reset App Data?";
  const confirmDescription = isAuthenticated
    ? "Are you sure you want to sign out and clear your data? This will clear stored preferences, reset cached data, log you out of your session, and start fresh."
    : "Are you sure you want to reset the app? This will clear stored preferences and cached data, then start fresh.";

  const handleForgetMeConfirm = async () => {
    setConfirmForgetOpen(false);
    onClose();

    try {
      localStorage.clear();
      sessionStorage.clear();
    } catch {
      // ignore
    }

    try {
      if ("caches" in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
    } catch {
      // ignore
    }

    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.href = "/?reset=true";
  };

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        aria-labelledby="settings-dialog-title"
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: "20px",
            p: 1,
            backgroundColor: isDark ? "#0f172a" : "#ffffff",
            color: isDark ? "#f8fafc" : "#0f172a",
            backgroundImage: "none",
            border: isDark ? "1px solid #334155" : "1px solid #e2e8f0",
          },
        }}
      >
        <DialogTitle
          id="settings-dialog-title"
          sx={{
            fontWeight: 700,
            fontSize: "1.25rem",
            display: "flex",
            alignItems: "center",
            pb: 1,
          }}
        >
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-slate-700 dark:text-slate-200" />
            <span>Settings</span>
          </div>
        </DialogTitle>

        <DialogContent sx={{ py: 1 }}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            {/* Sign Out & Clear Data Section */}
            <div className="md:col-span-2 mt-4">
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    {resetTitle}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {resetDescription}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setConfirmForgetOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{resetAction}</span>
                </button>
              </div>
            </div>

            {/* Appearance Section */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-3 flex items-center gap-1.5">
                <Palette className="w-3.5 h-3.5" />
                <span>Appearance</span>
              </h3>
              <ThemeToggle variant="segmented" onChange={onClose} />
            </div>

            {/* Site Manifest Section */}
            <div className="md:col-span-2 mt-2">
              <Accordion
                disableGutters
                elevation={0}
                sx={{
                  backgroundColor: "transparent",
                  border: isDark ? "1px solid #334155" : "1px solid #e2e8f0",
                  borderRadius: "16px !important",
                  "&:before": { display: "none" },
                  overflow: "hidden",
                }}
              >
                <AccordionSummary
                  expandIcon={<ChevronDown className="w-4 h-4 text-slate-400" />}
                  sx={{
                    px: 2,
                    minHeight: 44,
                    "& .MuiAccordionSummary-content": { my: 1 },
                  }}
                >
                  <div className="flex items-center justify-between w-full pr-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200">
                      <FileText className="w-3.5 h-3.5 text-slate-500" />
                      <span>Site Manifest</span>
                    </div>
                    {manifestLoaded && manifestData && (
                      <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                        {((manifestData as { docs?: unknown[] }).docs?.length ?? 0)} docs
                      </span>
                    )}
                  </div>
                </AccordionSummary>
                <AccordionDetails sx={{ px: 2, pb: 2, pt: 0 }}>
                  {manifestLoading && <p className="text-xs text-slate-500">Loading manifest...</p>}
                  {manifestError && <p className="text-xs text-red-500">Error: {manifestError}</p>}
                  {manifestLoaded && manifestData && (
                    <pre className="text-[11px] font-mono max-h-60 overflow-auto p-2.5 rounded-xl bg-slate-900 text-slate-100 border border-slate-800">
                      {JSON.stringify(manifestData, null, 2)}
                    </pre>
                  )}
                </AccordionDetails>
              </Accordion>
            </div>

            {/* God Mode Section */}
            {isGod && (
              <div className="md:col-span-2 mt-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    router.push("/godmode");
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800/60 hover:bg-purple-100 dark:hover:bg-purple-900/50 transition-colors cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                  <span>God Mode</span>
                </button>
              </div>
            )}

            {/* Public Prospect Section */}
            {/* <div className="md:col-span-2">
              <Prospects showDevOutput={false} />
            </div> */}
          </div>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2, justifyContent: "flex-end" }}>
          <IconButton
            onClick={onClose}
            size="large"
            aria-label="Done"
            sx={{
              color: isDark ? "#f8fafc" : "#0f172a",
              backgroundColor: isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(15, 23, 42, 0.06)",
              "&:hover": {
                backgroundColor: isDark ? "rgba(255, 255, 255, 0.16)" : "rgba(15, 23, 42, 0.12)",
              },
            }}
          >
            <Check className="w-6 h-6" />
          </IconButton>
        </DialogActions>
      </Dialog>

      {/* Confirm Reset Dialog */}
      <Dialog
        open={confirmForgetOpen}
        onClose={() => setConfirmForgetOpen(false)}
        aria-labelledby="forget-dialog-title"
        aria-describedby="forget-dialog-description"
        PaperProps={{
          sx: {
            borderRadius: "20px",
            p: 1,
            maxWidth: "420px",
            width: "100%",
            backgroundColor: isDark ? "#0f172a" : "#ffffff",
            color: isDark ? "#f8fafc" : "#0f172a",
            backgroundImage: "none",
            border: isDark ? "1px solid #334155" : "1px solid #e2e8f0",
          },
        }}
      >
        <DialogTitle id="forget-dialog-title" sx={{ fontWeight: 700, fontSize: "1.25rem" }}>
          {confirmTitle}
        </DialogTitle>
        <DialogContent>
          <DialogContentText
            id="forget-dialog-description"
            sx={{ color: isDark ? "#94a3b8" : "text.secondary", fontSize: "0.95rem" }}
          >
            {confirmDescription}
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
          <MuiButton
            onClick={() => setConfirmForgetOpen(false)}
            variant="outlined"
            sx={{
              borderRadius: "10px",
              textTransform: "none",
              fontWeight: 600,
              color: isDark ? "#cbd5e1" : "text.primary",
              borderColor: isDark ? "#475569" : "divider",
              backgroundColor: isDark ? "transparent" : "#ffffff",
            }}
          >
            Cancel
          </MuiButton>
          <MuiButton
            onClick={handleForgetMeConfirm}
            variant="contained"
            autoFocus
            sx={{
              borderRadius: "10px",
              textTransform: "none",
              fontWeight: 600,
              backgroundColor: isDark ? "#f8fafc" : "#0f172a",
              color: isDark ? "#0f172a" : "#ffffff",
              boxShadow: "none",
              "&:hover": {
                backgroundColor: isDark ? "#e2e8f0" : "#1e293b",
              },
            }}
          >
            {resetTitle}
          </MuiButton>
        </DialogActions>
      </Dialog>
    </>
  );
}
