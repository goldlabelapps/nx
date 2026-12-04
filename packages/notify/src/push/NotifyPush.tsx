"use client";

import React, { useState, useSyncExternalStore } from 'react';
import { useNotifyPush, type UseNotifyPushOptions, type UseNotifyPushResult } from './useNotifyPush';

const emptySubscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export interface NotifyPushProps extends UseNotifyPushOptions {
  /**
   * Display name of the consuming application (e.g. 'Wei Zang', 'NX° Private').
   */
  appName?: string;

  /**
   * Custom position for the opt-in banner ('top' | 'bottom'). Defaults to 'top'.
   */
  position?: 'top' | 'bottom';

  /**
   * Whether to display a floating manage button/indicator when push is enabled or denied
   * so the user can manage, disable, or reset permissions anytime. Defaults to true.
   */
  showManageControl?: boolean;

  /**
   * Custom styling class for the banner container.
   */
  className?: string;

  /**
   * Optional hook override (used for dependency injection / testing).
   */
  usePushHook?: (options?: UseNotifyPushOptions) => UseNotifyPushResult;

  /**
   * Whether the opt-in banner can be dismissed. Defaults to false.
   */
  dismissible?: boolean;

  /**
   * Optional mount override (used for SSR or unit tests).
   */
  mounted?: boolean;
}

/**
 * All-in-one Push Notification Component managed by @goldlabelapps/notify.
 * Drop into an app layout (e.g. apps/goldlabel/src/app/layout.tsx):
 *
 * <NotifyPush apiKey="pk_live_goldlabel" appId="goldlabel" />
 *
 * Manages:
 * - Installing push notification permission (browser prompt & FCM token registration)
 * - Removing push notification permission (unsubscribe & backend cleanup)
 * - Complete factory reset (purging local tokens, PushManager subscriptions & client state)
 */
export function NotifyPush({
  appName,
  position = 'top',
  showManageControl = true,
  className = '',
  usePushHook = useNotifyPush,
  dismissible = false,
  mounted: propMounted,
  ...hookOptions
}: NotifyPushProps = {}): React.JSX.Element | null {
  const storeMounted = useSyncExternalStore(emptySubscribe, getClientSnapshot, getServerSnapshot);
  const mounted = propMounted ?? storeMounted;
  const pushState = usePushHook(hookOptions);

  const {
    isSupported,
    permission,
    isSubscribed,
    isLoading,
    error,
    deviceType,
    subscribe,
    unsubscribe,
    reset,
    sendTestNotification,
  } = pushState;

  const [dismissed, setDismissed] = useState<boolean>(false);
  const [justEnabled, setJustEnabled] = useState<boolean>(false);
  const [manageOpen, setManageOpen] = useState<boolean>(false);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);

  if (!mounted || !isSupported) {
    return null;
  }

  const handleEnable = async () => {
    setActionFeedback(null);
    const success = await subscribe();
    if (success) {
      setJustEnabled(true);
      setActionFeedback('Push notifications enabled');
      setTimeout(() => {
        setJustEnabled(false);
        if (dismissible) {
          setDismissed(true);
        }
        setActionFeedback(null);
      }, 3500);
    }
  };

  const handleDisable = async () => {
    setActionFeedback(null);
    const success = await unsubscribe();
    if (success) {
      setActionFeedback('Push notifications disabled.');
      setTimeout(() => {
        setActionFeedback(null);
        setManageOpen(false);
      }, 2500);
    }
  };

  const handleReset = async () => {
    setActionFeedback(null);
    const success = await reset();
    if (success) {
      setActionFeedback('Reverted to factory settings. All tokens cleared.');
      setTimeout(() => {
        setActionFeedback(null);
        setManageOpen(false);
        setDismissed(false);
      }, 3000);
    }
  };

  const handleTest = async () => {
    setActionFeedback('Dispatching test alert...');
    const res = await sendTestNotification(
      `${appName || 'NX'} Test Alert`,
      `Test push notification successfully delivered to this ${deviceType}!`
    );
    setActionFeedback(res.message);
    setTimeout(() => setActionFeedback(null), 4000);
  };

  const shouldShowBanner =
    (!dismissible || !dismissed) &&
    (justEnabled ||
      (!isSubscribed && permission !== 'denied'));

  const displayName = appName || 'this app';

  return (
    <>
      {/* Opt-In Notification Banner */}
      {shouldShowBanner && (
        <aside
          role="region"
          aria-label="Push Notifications"
          className={`relative z-40 w-full bg-slate-900/95 dark:bg-[#081d20]/95 text-slate-100 dark:text-[#f0fdfc] ${
            position === 'top' ? 'border-b' : 'border-t fixed bottom-0 left-0 right-0'
          } border-slate-800 dark:border-[#0CF3DA]/20 backdrop-blur-md shadow-md transition-all duration-300 ${className}`}
        >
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
                  <span>
                    Enable push notifications to receive real-time alerts from {displayName} on this{' '}
                    <span className="inline-flex items-center gap-1 font-semibold text-cyan-400 dark:text-[#0CF3DA] underline decoration-cyan-500/40">
                      {deviceType}
                    </span>
                    .
                  </span>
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
        </aside>
      )}

      {/* Floating Permission Management Trigger & Modal */}
      {showManageControl && (
        <div className="fixed bottom-4 right-4 z-50 font-sans">
          {!manageOpen ? (
            <button
              type="button"
              onClick={() => setManageOpen(true)}
              aria-label="Manage Push Notifications"
              title={`Push notifications: ${isSubscribed ? 'Active' : permission === 'denied' ? 'Blocked' : 'Off'}`}
              className={`p-2.5 rounded-full shadow-lg border backdrop-blur-md transition-all active:scale-95 cursor-pointer flex items-center justify-center ${
                isSubscribed
                  ? 'bg-slate-900/90 dark:bg-[#0b2529]/90 border-emerald-500/40 text-emerald-400 hover:border-emerald-400'
                  : permission === 'denied'
                  ? 'bg-slate-900/90 dark:bg-[#0b2529]/90 border-rose-500/40 text-rose-400 hover:border-rose-400'
                  : 'bg-slate-900/90 dark:bg-[#0b2529]/90 border-slate-700 dark:border-[#0CF3DA]/30 text-slate-400 dark:text-cyan-400 hover:text-white'
              }`}
            >
              <span className="text-sm">🔔</span>
              {isSubscribed && (
                <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-black" />
              )}
            </button>
          ) : (
            <div className="w-80 rounded-2xl bg-slate-900/95 dark:bg-[#0b2529]/95 border border-slate-700 dark:border-[#0CF3DA]/30 p-4 shadow-2xl backdrop-blur-xl text-slate-100 text-xs space-y-3 animate-fadeIn">
              <div className="flex items-center justify-between border-b border-slate-800 dark:border-[#0CF3DA]/15 pb-2.5">
                <div className="flex items-center gap-2 font-mono font-bold text-white">
                  <span>🔔</span>
                  <span>Push Notifications</span>
                </div>
                <button
                  type="button"
                  onClick={() => setManageOpen(false)}
                  className="text-slate-400 hover:text-white p-1 cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {actionFeedback && (
                <div className="p-2 rounded-lg bg-cyan-950/60 border border-cyan-500/30 text-cyan-300 text-[11px] font-mono">
                  {actionFeedback}
                </div>
              )}

              <div className="space-y-1.5 font-mono text-[11px] bg-slate-950/60 p-2.5 rounded-xl border border-slate-800">
                <div className="flex justify-between">
                  <span className="text-slate-400">Status:</span>
                  <span
                    className={`font-semibold ${
                      isSubscribed
                        ? 'text-emerald-400'
                        : permission === 'denied'
                        ? 'text-rose-400'
                        : 'text-amber-400'
                    }`}
                  >
                    {isSubscribed
                      ? 'Subscribed & Active'
                      : permission === 'denied'
                      ? 'Blocked in Browser'
                      : 'Not Subscribed'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Device:</span>
                  <span className="text-slate-200 capitalize">{deviceType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">App:</span>
                  <span className="text-cyan-300">{displayName}</span>
                </div>
              </div>

              <div className="space-y-2 pt-1">
                {!isSubscribed ? (
                  <button
                    type="button"
                    disabled={isLoading || permission === 'denied'}
                    onClick={handleEnable}
                    className="w-full py-2 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 text-black font-semibold text-xs transition cursor-pointer disabled:opacity-50"
                  >
                    {isLoading ? 'Enabling...' : 'Enable Push Notifications'}
                  </button>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={isLoading}
                      onClick={handleDisable}
                      className="py-1.5 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-center font-medium transition cursor-pointer"
                      title="Unsubscribe push notifications on this device"
                    >
                      Disable Push
                    </button>
                    <button
                      type="button"
                      disabled={isLoading}
                      onClick={handleTest}
                      className="py-1.5 px-2 rounded-xl bg-[#0b2529] hover:bg-[#12363b] border border-[#0CF3DA]/30 text-cyan-300 text-center font-medium transition cursor-pointer"
                    >
                      Test Alert
                    </button>
                  </div>
                )}

                {/* Revert to Factory Settings / Hard Reset */}
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={handleReset}
                  className="w-full py-1.5 rounded-xl bg-rose-950/40 hover:bg-rose-900/60 border border-rose-500/30 text-rose-300 hover:text-white text-[11px] font-mono transition cursor-pointer flex items-center justify-center gap-1.5"
                  title="Clears all cached tokens, PushManager registrations, and reverts to clean default state"
                >
                  <span>↺ Revert to Factory Settings</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}
