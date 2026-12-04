"use client";

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { sendPing } from './client';
import { getPersistentDeviceId } from './fingerprint';
import { doc, setDoc, arrayUnion, serverTimestamp } from 'firebase/firestore';
import {
  subscribeToFingerprintDoc,
  detectFingerprintEvent,
  getOrInitNotifyFirestore,
  type NotifyFingerprintDoc,
} from '../firestore/subscriptions';
import {
  FingerprintToast,
  resolveAvatarValue,
  resolveNameValue,
  isEmojiAvatar,
} from './FingerprintToast';
import {
  NotifyChatHistory,
  deduplicateNotifyMessages,
  getNotifyMessageTimestampMs,
} from './NotifyChatHistory';
import { sendNotifyMessage } from '../client/notifyClient';
import { DEFAULT_PING_INTERVAL_MS } from '../constants';
import { useProspectTracker } from '../prospects/useProspectTracker';
import { resolveProspectEndpoint } from '../prospects/tracker';
import type {
  PingProps,
  PingOptions,
  DeviceTelemetry,
  PingResult,
  NotifyChatMessage,
} from './types';
import { resolveNotifyTheme } from './theme';

/**
 * Hook to trigger and inspect device telemetry ping in React.
 */
export function usePing(options: PingOptions) {
  const [telemetry, setTelemetry] = useState<DeviceTelemetry | null>(null);
  const [result, setResult] = useState<PingResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    const executePing = (forcePing = options.force) => {
      return sendPing({
        ...options,
        force: forcePing,
        onSuccess: (data, resData) => {
          if (isMounted) {
            setTelemetry(data);
            setResult(resData || null);
            setIsLoading(false);
          }
          options.onSuccess?.(data, resData);
        },
        onError: (err) => {
          if (isMounted) {
            setError(err);
            setIsLoading(false);
          }
          options.onError?.(err);
        },
      });
    };

    executePing().then((res) => {
      if (isMounted && res === null) {
        setIsLoading(false);
      }
    });

    let intervalId: ReturnType<typeof setInterval> | null = null;
    if (options.intervalMs && options.intervalMs > 0) {
      intervalId = setInterval(() => {
        if (typeof document !== 'undefined' && document.hidden) {
          return;
        }
        void executePing(true);
      }, options.intervalMs);
    }

    return () => {
      isMounted = false;
      if (intervalId !== null) {
        clearInterval(intervalId);
      }
    };
  }, [
    options.apiKey,
    options.endpoint,
    options.force,
    options.waitForInteraction,
    options.intervalMs,
    JSON.stringify(options.metadata),
  ]);

  return { telemetry, result, isNew: Boolean(result?.isNew), isLoading, error };
}

/**
 * Root React Component that:
 * 1. Pings device telemetry to https://private.goldlabel.pro/api/notify/ping.
 * 2. Subscribes in real time (`onSnapshot`) to `fingerprints/{deviceId}` in Firestore so when a user in `private`
 *    saves a change to this fingerprint document, this individual client reacts immediately.
 */
export function Ping({
  disabled = false,
  subscribeToEvents = true,
  showEventToast = true,
  showCreationToast = true,
  creationToastMessage = 'Fingerprint noted',
  showFingerprintToast = false,
  initialMinimized = false,
  trackProspects = true,
  prospectEndpoint,
  device: deviceProp,
  name: nameProp,
  avatar: avatarProp,
  initialToast,
  onDeviceChange,
  onFingerprintEvent,
  onFingerprintCreated,
  onSendMessage,
  intervalMs = DEFAULT_PING_INTERVAL_MS,
  theme,
  colors,
  primaryColor,
  ...options
}: PingProps): React.JSX.Element | null {
  useProspectTracker({
    enabled: !disabled && trackProspects,
    trackingEndpoint: prospectEndpoint || resolveProspectEndpoint(options.endpoint),
  });

  const [activeToast, setActiveToast] = useState<{
    title?: string;
    message: string;
    type: 'creation' | 'event';
  } | null>(initialToast ? { type: 'event', ...initialToast } : null);
  const [isMinimized, setIsMinimized] = useState<boolean>(() => {
    if (initialMinimized) return true;
    if (typeof window !== 'undefined') {
      try {
        if (sessionStorage.getItem('notify_messenger_minimized') === 'true') {
          return true;
        }
      } catch {
        // sessionStorage restricted
      }
    }
    return false;
  });
  const userMinimizedRef = useRef<boolean>(isMinimized);
  const lastMinimizedAtRef = useRef<number>(isMinimized ? Date.now() : 0);

  useEffect(() => {
    if (initialMinimized) {
      setIsMinimized(true);
      userMinimizedRef.current = true;
      lastMinimizedAtRef.current = Date.now();
    }
  }, [initialMinimized]);

  const handleMinimize = () => {
    setIsMinimized(true);
    userMinimizedRef.current = true;
    lastMinimizedAtRef.current = Date.now();
    try {
      sessionStorage.setItem('notify_messenger_minimized', 'true');
    } catch {
      // sessionStorage restricted
    }
  };

  const handleOpenMessenger = () => {
    setIsMinimized(false);
    userMinimizedRef.current = false;
    try {
      sessionStorage.removeItem('notify_messenger_minimized');
    } catch {
      // sessionStorage restricted
    }
  };

  const [currentDevice, setCurrentDevice] = useState<NotifyFingerprintDoc | null>(deviceProp || null);
  const [replyText, setReplyText] = useState('');
  const [isSendingReply, setIsSendingReply] = useState(false);
  const [replySuccess, setReplySuccess] = useState(false);
  const [replyError, setReplyError] = useState<string | null>(null);
  const [localReplies, setLocalReplies] = useState<Array<{
    id: string;
    sender: string;
    message: string;
    timestamp: number;
  }>>([]);

  useEffect(() => {
    if (deviceProp !== undefined) {
      setCurrentDevice(deviceProp);
    }
  }, [deviceProp]);

  const prevDocRef = useRef<NotifyFingerprintDoc | null>(null);
  const isFirstSnapshotRef = useRef<boolean>(true);
  const lastNotedFingerprintRef = useRef<string | null>(null);
  const onDeviceChangeRef = useRef(onDeviceChange);
  const onFingerprintEventRef = useRef(onFingerprintEvent);
  const onFingerprintCreatedRef = useRef(onFingerprintCreated);
  const onSendMessageRef = useRef(onSendMessage);
  const onSuccessRef = useRef(options.onSuccess);

  useEffect(() => {
    onDeviceChangeRef.current = onDeviceChange;
    onFingerprintEventRef.current = onFingerprintEvent;
    onFingerprintCreatedRef.current = onFingerprintCreated;
    onSendMessageRef.current = onSendMessage;
    onSuccessRef.current = options.onSuccess;
  }, [onDeviceChange, onFingerprintEvent, onFingerprintCreated, onSendMessage, options.onSuccess]);

  // 1. Send initial and periodic telemetry pings
  useEffect(() => {
    if (disabled) return;

    const handleSuccess = (telemetry: DeviceTelemetry, result?: PingResult) => {
      if (result?.isNew) {
        const fpKey = telemetry.fingerprint || telemetry.deviceId || 'created';
        const isAlreadyNoted = lastNotedFingerprintRef.current === fpKey;
        if (!isAlreadyNoted) {
          lastNotedFingerprintRef.current = fpKey;
          onFingerprintCreatedRef.current?.(result, telemetry);
          if (showCreationToast) {
            setActiveToast({
              title:
                (telemetry.metadata?.appName as string) ||
                (telemetry.metadata?.app as string) ||
                'NX° Private',
              message: creationToastMessage || 'Fingerprint noted',
              type: 'creation',
            });
          }
        }
      }
      onSuccessRef.current?.(telemetry, result);
    };

    void sendPing({
      ...options,
      intervalMs,
      onSuccess: handleSuccess,
    });

    const handleFirstInteraction = () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('pointerdown', handleFirstInteraction);
        window.removeEventListener('keydown', handleFirstInteraction);
        window.removeEventListener('scroll', handleFirstInteraction);
        window.removeEventListener('touchstart', handleFirstInteraction);
      }
      void sendPing({
        ...options,
        intervalMs,
        force: true,
        waitForInteraction: false,
        onSuccess: handleSuccess,
      });
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('pointerdown', handleFirstInteraction, { once: true, passive: true });
      window.addEventListener('keydown', handleFirstInteraction, { once: true, passive: true });
      window.addEventListener('scroll', handleFirstInteraction, { once: true, passive: true });
      window.addEventListener('touchstart', handleFirstInteraction, { once: true, passive: true });
    }

    let intervalId: ReturnType<typeof setInterval> | null = null;
    if (intervalMs && intervalMs > 0) {
      intervalId = setInterval(() => {
        if (typeof document !== 'undefined' && document.hidden) {
          return;
        }
        void sendPing({
          ...options,
          intervalMs,
          force: true,
          waitForInteraction: false,
          onSuccess: handleSuccess,
        });
      }, intervalMs);
    }

    return () => {
      if (intervalId !== null) {
        clearInterval(intervalId);
      }
      if (typeof window !== 'undefined') {
        window.removeEventListener('pointerdown', handleFirstInteraction);
        window.removeEventListener('keydown', handleFirstInteraction);
        window.removeEventListener('scroll', handleFirstInteraction);
        window.removeEventListener('touchstart', handleFirstInteraction);
      }
    };
  }, [
    disabled,
    options.apiKey,
    options.endpoint,
    options.force,
    options.waitForInteraction,
    intervalMs,
    showCreationToast,
    creationToastMessage,
    JSON.stringify(options.metadata),
  ]);

  // 2. Subscribe in real time to `fingerprints/{deviceId}` in Firestore to react to operator edits from `private`
  useEffect(() => {
    if (disabled || !subscribeToEvents || typeof window === 'undefined') return;

    const deviceId = getPersistentDeviceId();
    if (!deviceId || deviceId === 'ssr-pending') return;

    isFirstSnapshotRef.current = true;
    prevDocRef.current = null;

    const unsubscribe = subscribeToFingerprintDoc({
      deviceId,
      collectionName: 'fingerprints',
      onUpdate: (docData) => {
        setCurrentDevice(docData);
        onDeviceChangeRef.current?.(docData);

        if (isFirstSnapshotRef.current) {
          isFirstSnapshotRef.current = false;
          prevDocRef.current = docData;
          return;
        }

        const event = detectFingerprintEvent(prevDocRef.current, docData);
        prevDocRef.current = docData;

        if (event) {
          onFingerprintEventRef.current?.(event);

          try {
            window.dispatchEvent(
              new CustomEvent('notify:fingerprint-event', {
                detail: event,
              })
            );
          } catch {
            // Ignore CustomEvent dispatch error
          }

          const clientAction = docData?.clientEvent?.type;
          if (clientAction === 'reload') {
            window.location.reload();
            return;
          }
          if (clientAction === 'redirect' && typeof docData?.clientEvent?.url === 'string') {
            window.location.assign(docData.clientEvent.url);
            return;
          }

          if (showEventToast) {
            setActiveToast({
              title: docData?.clientEvent?.title || undefined,
              message: event.summary,
              type: 'event',
            });

            // If a user minimised it, it should stay minimised.
            // Only unminimise if an operator sends a genuinely new clientEvent message after minimization.
            const hasNewOperatorMessage =
              event.changedFields.includes('clientEvent') &&
              Boolean(docData?.clientEvent?.message) &&
              Boolean(
                docData?.clientEvent?.timestamp &&
                  getNotifyMessageTimestampMs(docData.clientEvent.timestamp) > lastMinimizedAtRef.current
              );

            if (hasNewOperatorMessage) {
              userMinimizedRef.current = false;
              setIsMinimized(false);
              try {
                sessionStorage.removeItem('notify_messenger_minimized');
              } catch {
                // sessionStorage restricted
              }
            } else if (!userMinimizedRef.current) {
              setIsMinimized(false);
            }
          }
        }
      },
    });

    return () => {
      unsubscribe();
    };
  }, [disabled, subscribeToEvents, showEventToast]);

  // Auto-dismiss toast: creation toasts dismiss after 6 seconds; event toasts wait for user reply
  useEffect(() => {
    if (!activeToast) return;
    if (activeToast.type === 'event') return;
    const timer = setTimeout(() => {
      setActiveToast(null);
    }, 6000);
    return () => clearTimeout(timer);
  }, [activeToast]);

  const resolvedName = resolveNameValue(nameProp, currentDevice);
  const resolvedAvatar = resolveAvatarValue({ avatar: avatarProp }, currentDevice);
  const isEmoji = isEmojiAvatar(resolvedAvatar);

  const handleSendReply = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const text = replyText.trim();
    if (!text || isSendingReply) return;

    setIsSendingReply(true);
    setReplyError(null);
    setReplySuccess(false);

    try {
      const deviceId =
        currentDevice?.deviceId ||
        currentDevice?.id ||
        (typeof window !== 'undefined' ? getPersistentDeviceId() : '');

      if (onSendMessageRef.current) {
        await onSendMessageRef.current(text, {
          deviceId,
          name: resolvedName,
          avatar: resolvedAvatar,
        });
      }

      const endpoint = options.endpoint
        ? options.endpoint.replace(/\/notify\/ping\/?$/, '/notify/message')
        : (typeof window !== 'undefined' && window.location.hostname.includes('localhost')
            ? '/api/notify/message'
            : 'https://private.goldlabel.pro/api/notify/message');

      if (options.apiKey) {
        try {
          await sendNotifyMessage({
            apiKey: options.apiKey,
            endpoint,
            deviceId,
            title: resolvedName ? `Reply from ${resolvedName}` : 'Client Message',
            body: text,
            url: typeof window !== 'undefined' ? window.location.href : undefined,
          });
        } catch (apiErr) {
          if (!onSendMessageRef.current) {
            console.warn('[@goldlabelapps/notify] sendNotifyMessage failed:', apiErr);
          }
        }
      } else {
        // Direct device reply when client browser doesn't have an API key
        try {
          await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              deviceId,
              sender: 'client',
              title: resolvedName ? `Reply from ${resolvedName}` : 'Client Message',
              body: text,
              message: text,
              url: typeof window !== 'undefined' ? window.location.href : undefined,
            }),
          });
        } catch (fetchErr) {
          console.warn('[@goldlabelapps/notify] Direct client reply fetch failed:', fetchErr);
        }
      }

      // If client has direct Firestore connection, also record reply directly to fingerprint
      try {
        const db = getOrInitNotifyFirestore(options.db);
        if (db && deviceId) {
          const docRef = doc(db, options.collectionName || 'fingerprints', deviceId);
          await setDoc(
            docRef,
            {
              messages: arrayUnion({
                id: `reply_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                sender: 'client',
                title: resolvedName ? `Reply from ${resolvedName}` : 'Client Message',
                message: text,
                timestamp: Date.now(),
                url: typeof window !== 'undefined' ? window.location.href : '/',
              }),
              updatedAt: serverTimestamp(),
            },
            { merge: true }
          );
        }
      } catch {
        // Ignore direct client Firestore error if API succeeds
      }

      try {
        if (typeof window !== 'undefined') {
          window.dispatchEvent(
            new CustomEvent('notify:client-message', {
              detail: {
                message: text,
                deviceId,
                name: resolvedName,
                avatar: resolvedAvatar,
              },
            })
          );
        }
      } catch {
        // Ignore custom event error
      }

      const newReply = {
        id: `reply_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        sender: 'user',
        message: text,
        timestamp: Date.now(),
      };
      setLocalReplies((prev) => [...prev, newReply]);
      setReplyText('');
      setReplySuccess(true);

      setTimeout(() => {
        setReplySuccess(false);
      }, 4000);
    } catch (err) {
      setReplyError(err instanceof Error ? err.message : 'Failed to send message');
    } finally {
      setIsSendingReply(false);
    }
  };

  const conversationMessages = useMemo(() => {
    const list: Array<{
      id: string;
      sender: 'operator' | 'user' | 'client' | 'system' | string;
      title?: string;
      message: string;
      timestamp?: number | string;
    }> = [];

    const docMsgs =
      (currentDevice?.messages as Array<Record<string, unknown>> | undefined) ||
      ((currentDevice?.metadata as Record<string, unknown> | undefined)?.messages as Array<Record<string, unknown>> | undefined);

    if (Array.isArray(docMsgs)) {
      for (const m of docMsgs) {
        if (m && typeof m === 'object') {
          const text = String(m.message || m.body || '').trim();
          if (text) {
            list.push({
              id: String(m.id || `msg_${Math.random()}`),
              sender: String(m.sender || 'operator'),
              title: m.title ? String(m.title) : undefined,
              message: text,
              timestamp: (m.timestamp as number | string) || (m.createdAt as number | string) || undefined,
            });
          }
        }
      }
    }

    if (activeToast && activeToast.type === 'event' && activeToast.message) {
      const activeMsgText = String(activeToast.message).trim();
      const exists = list.some((m) => (m.message || '').trim() === activeMsgText);
      if (!exists) {
        list.push({
          id: 'initial_event',
          sender: 'operator',
          title: activeToast.title,
          message: activeMsgText,
          timestamp: Date.now(),
        });
      }
    }

    for (const reply of localReplies) {
      const replyMsgText = String(reply.message).trim();
      const exists = list.some(
        (m) =>
          m.id === reply.id ||
          ((m.message || '').trim() === replyMsgText && (m.sender === 'user' || m.sender === 'client'))
      );
      if (!exists) {
        list.push({
          id: reply.id,
          sender: 'user',
          message: replyMsgText,
          timestamp: reply.timestamp,
        });
      }
    }

    const deduplicated = deduplicateNotifyMessages(list as NotifyChatMessage[]);

    deduplicated.sort((a, b) => {
      const tA = getNotifyMessageTimestampMs(a.timestamp);
      const tB = getNotifyMessageTimestampMs(b.timestamp);
      return tA - tB;
    });

    return deduplicated;
  }, [currentDevice, activeToast, localReplies]);

  if (!activeToast && !showFingerprintToast) {
    return null;
  }

  const resolvedTheme = resolveNotifyTheme(theme, colors, primaryColor);
  const isDark = resolvedTheme.mode === 'dark';

  return (
    <>
      {showFingerprintToast && (
        <FingerprintToast
          device={currentDevice}
          theme={theme}
          colors={colors}
          primaryColor={primaryColor}
        />
      )}
      {activeToast && (
        isMinimized ? (
          <button
            type="button"
            onClick={handleOpenMessenger}
            aria-label="Open messenger"
            title="Open messenger"
            data-testid="notify-messenger-fab"
            style={{
              position: 'fixed',
              bottom: showFingerprintToast && currentDevice?.name ? '70px' : '20px',
              right: '20px',
              zIndex: 9999,
              width: '52px',
              height: '52px',
              borderRadius: '9999px',
              backgroundColor: resolvedTheme.colors.background,
              color: resolvedTheme.colors.primary,
              border: `1px solid ${resolvedTheme.colors.border}`,
              boxShadow: isDark
                ? '0 8px 24px rgba(0, 0, 0, 0.5), 0 0 16px rgba(12, 243, 218, 0.25)'
                : '0 8px 24px rgba(0, 0, 0, 0.12), 0 0 16px rgba(0, 0, 0, 0.05)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              padding: 0,
              outline: 'none',
              backdropFilter: 'blur(10px)',
              transition: 'transform 0.15s ease, box-shadow 0.15s ease',
            }}
          >
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {resolvedAvatar ? (
                isEmoji ? (
                  <span
                    aria-hidden="true"
                    data-testid="notify-messenger-fab-avatar-emoji"
                    style={{ fontSize: '24px', lineHeight: 1 }}
                  >
                    {resolvedAvatar}
                  </span>
                ) : (
                  <img
                    src={resolvedAvatar}
                    alt=""
                    aria-hidden="true"
                    data-testid="notify-messenger-fab-avatar-img"
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '9999px',
                      objectFit: 'cover',
                      border: `1px solid ${resolvedTheme.colors.border}`,
                      display: 'block',
                    }}
                  />
                )
              ) : (
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  data-testid="notify-messenger-fab-icon"
                >
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
              )}
              {/* Green active dot badge */}
              <span
                aria-hidden="true"
                data-testid="notify-messenger-fab-badge"
                style={{
                  position: 'absolute',
                  top: '-2px',
                  right: '-2px',
                  width: '10px',
                  height: '10px',
                  borderRadius: '9999px',
                  backgroundColor: '#10B981',
                  border: `2px solid ${isDark ? '#081D20' : '#ffffff'}`,
                  boxShadow: '0 0 6px #10B981',
                }}
              />
            </div>
          </button>
        ) : (
          <div
            role="status"
            aria-live="polite"
            data-testid={activeToast.type === 'creation' ? 'notify-fingerprint-creation-toast' : 'notify-fingerprint-event-toast'}
            style={{
              position: 'fixed',
              bottom: showFingerprintToast && currentDevice?.name ? '70px' : '20px',
              right: '20px',
              zIndex: 9999,
              maxWidth: '380px',
              width: 'calc(100vw - 40px)',
              padding: '12px 14px',
              borderRadius: '16px',
              backgroundColor: resolvedTheme.colors.background,
              color: resolvedTheme.colors.text,
              border: `1px solid ${resolvedTheme.colors.border}`,
              boxShadow: resolvedTheme.colors.shadow,
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
              fontSize: '12px',
              lineHeight: 1.4,
              backdropFilter: 'blur(10px)',
            }}
          >
            <div>
              {activeToast.type === 'creation' ? (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <button
                        type="button"
                        onClick={handleMinimize}
                        aria-label="Minimize messenger"
                        title="Minimize messenger"
                        data-testid="notify-toast-minimize-button"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: '20px',
                          height: '20px',
                          borderRadius: '4px',
                          border: `1px solid ${resolvedTheme.colors.border}`,
                          backgroundColor: 'transparent',
                          color: resolvedTheme.colors.primary,
                          cursor: 'pointer',
                          padding: 0,
                          flexShrink: 0,
                        }}
                      >
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                          data-testid="notify-toast-minimize-icon"
                        >
                          <line x1="7" y1="7" x2="17" y2="17" />
                          <polyline points="7 17 17 17 17 7" />
                        </svg>
                      </button>
                      <div style={{ color: resolvedTheme.colors.primary, fontWeight: 700 }}>
                        {activeToast.title}
                      </div>
                    </div>
                  </div>
                  <div style={{ color: resolvedTheme.colors.textMuted }}>
                    {activeToast.message}
                  </div>
                </>
              ) : (
                <>
                  {/* Header bar */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '8px',
                      borderBottom: `1px solid ${resolvedTheme.colors.border}`,
                      paddingBottom: '8px',
                      marginBottom: '8px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                      <button
                        type="button"
                        onClick={handleMinimize}
                        aria-label="Minimize messenger"
                        title="Minimize messenger"
                        data-testid="notify-toast-minimize-button"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: '24px',
                          height: '24px',
                          borderRadius: '6px',
                          border: `1px solid ${resolvedTheme.colors.border}`,
                          backgroundColor: isDark ? 'rgba(12, 243, 218, 0.08)' : 'rgba(15, 23, 42, 0.04)',
                          color: resolvedTheme.colors.primary,
                          cursor: 'pointer',
                          padding: 0,
                          flexShrink: 0,
                          transition: 'all 0.15s ease',
                        }}
                      >
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                          data-testid="notify-toast-minimize-icon"
                        >
                          <line x1="7" y1="7" x2="17" y2="17" />
                          <polyline points="7 17 17 17 17 7" />
                        </svg>
                      </button>

                      {(resolvedAvatar || resolvedName) && (
                      <div
                        data-testid="notify-toast-sender-info"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          minWidth: 0,
                        }}
                      >
                        {resolvedAvatar && (
                          isEmoji ? (
                            <span
                              aria-hidden="true"
                              data-testid="notify-toast-avatar-emoji"
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                width: '24px',
                                height: '24px',
                                borderRadius: '9999px',
                                fontSize: '13px',
                                lineHeight: 1,
                                flexShrink: 0,
                                backgroundColor: isDark ? 'rgba(12, 243, 218, 0.15)' : 'rgba(15, 23, 42, 0.06)',
                              }}
                            >
                              {resolvedAvatar}
                            </span>
                          ) : (
                            <img
                              src={resolvedAvatar}
                              alt=""
                              aria-hidden="true"
                              data-testid="notify-toast-avatar-img"
                              style={{
                                width: '24px',
                                height: '24px',
                                borderRadius: '9999px',
                                objectFit: 'cover',
                                flexShrink: 0,
                                border: `1px solid ${resolvedTheme.colors.border}`,
                                display: 'block',
                              }}
                            />
                          )
                        )}
                        {resolvedName && (
                          <span
                            data-testid="notify-toast-name"
                            style={{
                              color: resolvedTheme.colors.text,
                              fontWeight: 700,
                              fontSize: '12px',
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              maxWidth: '180px',
                            }}
                          >
                            {resolvedName}
                          </span>
                        )}
                      </div>
                    )}
                    <span
                      style={{
                        display: 'inline-block',
                        width: '6px',
                        height: '6px',
                        borderRadius: '9999px',
                        backgroundColor: '#10B981',
                        boxShadow: '0 0 6px #10B981',
                        flexShrink: 0,
                      }}
                    />
                  </div>
                </div>

                {/* WhatsApp Chat Message History */}
                <NotifyChatHistory
                  messages={conversationMessages}
                  maxHeight="220px"
                  testId="notify-toast-chat-messages"
                  theme={theme}
                  colors={colors}
                  primaryColor={primaryColor}
                />

                {/* Reply Form */}
                <form
                  onSubmit={handleSendReply}
                  data-testid="notify-toast-reply-form"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                  }}
                >
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Type a message..."
                    aria-label="Message text"
                    data-testid="notify-toast-reply-input"
                    disabled={isSendingReply}
                    style={{
                      flex: 1,
                      minWidth: 0,
                      padding: '7px 11px',
                      borderRadius: '10px',
                      backgroundColor: resolvedTheme.colors.inputBackground,
                      border: `1px solid ${resolvedTheme.colors.inputBorder}`,
                      color: resolvedTheme.colors.inputText,
                      fontFamily: 'inherit',
                      fontSize: '12px',
                      outline: 'none',
                    }}
                  />
                  <button
                    type="submit"
                    disabled={isSendingReply || !replyText.trim()}
                    data-testid="notify-toast-send-button"
                    aria-label="Send message"
                    style={{
                      padding: '7px 14px',
                      borderRadius: '10px',
                      backgroundColor: resolvedTheme.colors.primary,
                      color: resolvedTheme.colors.primaryContrast,
                      border: 'none',
                      fontWeight: 700,
                      fontFamily: 'inherit',
                      fontSize: '12px',
                      cursor: isSendingReply || !replyText.trim() ? 'not-allowed' : 'pointer',
                      opacity: isSendingReply || !replyText.trim() ? 0.6 : 1,
                      flexShrink: 0,
                      transition: 'all 0.15s ease',
                      boxShadow: isDark
                        ? '0 2px 8px rgba(12, 243, 218, 0.25)'
                        : '0 2px 8px rgba(0, 0, 0, 0.1)',
                    }}
                  >
                    {isSendingReply ? 'Sending...' : 'Send'}
                  </button>
                </form>

                {replySuccess && (
                  <div
                    data-testid="notify-toast-send-success"
                    style={{
                      color: resolvedTheme.colors.primary,
                      fontSize: '11px',
                      marginTop: '6px',
                      fontWeight: 600,
                    }}
                  >
                    ✓ Message sent
                  </div>
                )}

                {replyError && (
                  <div
                    data-testid="notify-toast-send-error"
                    style={{
                      color: '#f87171',
                      fontSize: '11px',
                      marginTop: '6px',
                    }}
                  >
                    {replyError}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )
    )}
  </>
);
}

/**
 * Alias for `<Ping />` emphasizing both fingerprint registration and real-time client event subscription.
 */
export const NotifyFingerprintClient = Ping;

export {
  NotifyChatHistory,
  FingerprintChatHistory,
  NotifyChatMessages,
  formatWhatsAppTime,
  extractNotifyMessages,
  deduplicateNotifyMessages,
  getNotifyMessageTimestampMs,
} from './NotifyChatHistory';

export {
  resolveNotifyTheme,
  DEFAULT_DARK_THEME_COLORS,
  DEFAULT_LIGHT_THEME_COLORS,
} from './theme';
export type {
  NotifyThemeMode,
  NotifyThemeColors,
  ResolvedNotifyTheme,
} from './types';
