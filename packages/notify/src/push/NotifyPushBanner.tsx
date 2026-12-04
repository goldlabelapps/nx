"use client";

import React, { useState, useSyncExternalStore } from 'react';
import { useNotifyPush, type UseNotifyPushOptions } from './useNotifyPush';

const emptySubscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export interface NotifyPushBannerProps extends UseNotifyPushOptions {
  /**
   * Optional hook override (used for dependency injection / testing).
   */
  usePushHook?: (options?: UseNotifyPushOptions) => ReturnType<typeof useNotifyPush>;
  /**
   * Whether the banner can be dismissed with a close button. Defaults to false.
   */
  dismissible?: boolean;
  /**
   * Optional mount override (used for SSR or unit tests).
   */
  mounted?: boolean;
  /**
   * Custom label for the banner. Defaults to 'Push Notifications'.
   */
  label?: React.ReactNode;
}

/**
 * Push notification opt-in banner component managed by @goldlabelapps/notify.
 */
export function NotifyPushBanner({
  usePushHook = useNotifyPush,
  dismissible = false,
  mounted: propMounted,
  label = 'Push Notifications',
  ...hookOptions
}: NotifyPushBannerProps = {}): React.JSX.Element | null {
  const storeMounted = useSyncExternalStore(emptySubscribe, getClientSnapshot, getServerSnapshot);
  const mounted = propMounted ?? storeMounted;
  const {
    isSupported,
    permission,
    isSubscribed,
    isLoading,
    error,
    subscribe,
  } = usePushHook(hookOptions);

  const [dismissed, setDismissed] = useState<boolean>(false);
  const [justEnabled, setJustEnabled] = useState<boolean>(false);

  if (
    !mounted ||
    (dismissible && dismissed) ||
    !isSupported ||
    (isSubscribed && !justEnabled) ||
    permission === 'denied'
  ) {
    return null;
  }

  const handleEnable = async () => {
    const success = await subscribe();
    if (success) {
      setJustEnabled(true);
      setTimeout(() => {
        setJustEnabled(false);
        if (dismissible) {
          setDismissed(true);
        }
      }, 4000);
    }
  };

  return (
    <div className="relative z-40 w-full bg-slate-900/95 dark:bg-[#081d20]/95 text-slate-100 dark:text-[#f0fdfc] border-b border-slate-800 dark:border-[#0CF3DA]/20 backdrop-blur-md shadow-md transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 py-2.5 sm:px-6 lg:px-8 flex items-center justify-between gap-3 text-xs sm:text-sm">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="p-1.5 rounded-lg bg-cyan-500/10 dark:bg-[#0CF3DA]/10 text-cyan-400 dark:text-[#0CF3DA] border border-cyan-500/20 shrink-0">
            <span aria-hidden="true">{justEnabled ? '✓' : '🔔'}</span>
          </div>
          <p className="truncate font-medium">
            {justEnabled ? (
              <span className="text-emerald-400 dark:text-[#24C3B2]">
                Push notifications enabled
              </span>
            ) : (
              <span>{label}</span>
            )}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!justEnabled && (
            <button
              type="button"
              disabled={isLoading}
              onClick={handleEnable}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-[#126A71] hover:bg-[#0e545a] text-white dark:bg-[#0CF3DA] dark:text-[#041416] dark:hover:bg-[#24C3B2] active:scale-95 transition cursor-pointer shadow-sm disabled:opacity-75"
            >
              <span>{isLoading ? 'Enabling...' : 'Enable'}</span>
            </button>
          )}

          {dismissible && (
            <button
              type="button"
              onClick={() => setDismissed(true)}
              aria-label="Dismiss banner"
              className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 dark:text-[#7fc3be] dark:hover:text-[#f0fdfc] dark:hover:bg-[#0CF3DA]/10 transition cursor-pointer"
            >
              <span aria-hidden="true">✕</span>
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="bg-red-600 dark:bg-red-950/90 text-white dark:text-red-200 border-t border-red-500/20 text-xs px-4 py-1.5 text-center">
          {error}
        </div>
      )}
    </div>
  );
}

/**
 * Alias for drop-in compatibility with apps/private.
 */
export const PushNotificationBanner = NotifyPushBanner;
