"use client";

import { useState, useEffect, useCallback } from 'react';
import type { Messaging } from 'firebase/messaging';
import {
  DEFAULT_FIREBASE_WEB_CONFIG,
  DEFAULT_PUSH_ENDPOINT,
  NOTIFY_PUSH_CLIENT_ID_KEY,
  NOTIFY_PUSH_CLIENT_SUBSCRIBED_KEY,
  NOTIFY_PUSH_CLIENT_TOKEN_KEY,
  LEGACY_PUSH_STORAGE_KEYS,
} from '../constants';
import {
  subscribeNotifyPush,
  unsubscribeNotifyPush,
  sendNotifyPush,
} from '../client/notifyClient';
import { getOrInitNotifyFirebaseApp } from '../firestore/subscriptions';
import { getPersistentDeviceId } from '../ping/fingerprint';

export type PushClientDeviceType = 'android' | 'desktop' | 'mobile' | 'ios' | 'unknown';

export interface NotifyPushClientState {
  isSupported: boolean;
  permission: NotificationPermission;
  isSubscribed: boolean;
  isClientSubscribed?: boolean;
  token: string | null;
  clientToken?: string | null;
  clientId?: string | null;
  isLoading: boolean;
  error: string | null;
  deviceType: PushClientDeviceType;
}

export type PushNotificationState = NotifyPushClientState;

export interface UseNotifyPushResult extends NotifyPushClientState {
  subscribe: (forceRefresh?: boolean) => Promise<boolean>;
  unsubscribe: () => Promise<boolean>;
  reset: () => Promise<boolean>;
  sendTestNotification: (
    customTitle?: string,
    customBody?: string,
    customUrl?: string
  ) => Promise<{ success: boolean; message: string }>;
  registerToken?: (fcmToken: string) => Promise<boolean>;
  unregisterToken?: () => Promise<boolean>;
  sendPush?: (params: {
    title: string;
    body: string;
    url?: string;
    icon?: string;
    tag?: string;
  }) => Promise<unknown>;
}

export interface UseNotifyPushOptions {
  apiKey?: string;
  appId?: string;
  endpoint?: string;
  subscribeEndpoint?: string;
  unsubscribeEndpoint?: string;
  testEndpoint?: string;
  userId?: string;
  vapidKey?: string;
  autoSyncOnMount?: boolean;
}

function detectClientDeviceType(): PushClientDeviceType {
  if (typeof navigator === 'undefined') return 'unknown';
  const ua = navigator.userAgent.toLowerCase();
  if (ua.includes('android')) return 'android';
  if (ua.includes('iphone') || ua.includes('ipad') || ua.includes('ipod')) return 'ios';
  if (/mobile|tablet|ip(ad|hone|od)|android/i.test(ua)) return 'mobile';
  return 'desktop';
}

function checkIsPushSupported(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  return 'Notification' in window && 'serviceWorker' in navigator;
}

function getInitialPermission(): NotificationPermission {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'default';
  return Notification.permission;
}

function purgeLegacyPushStorageKeys(): void {
  if (typeof window === 'undefined') return;
  try {
    for (const legacyKey of LEGACY_PUSH_STORAGE_KEYS) {
      localStorage.removeItem(legacyKey);
    }
  } catch {
    // Ignore storage access errors
  }
}

export function getOrCreatePushClientId(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const existing = localStorage.getItem(NOTIFY_PUSH_CLIENT_ID_KEY);
    if (existing && existing.trim()) {
      return existing.trim();
    }
    const deviceId = getPersistentDeviceId();
    const resolved =
      deviceId && deviceId !== 'ssr-pending'
        ? deviceId
        : `push_client_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(NOTIFY_PUSH_CLIENT_ID_KEY, resolved);
    return resolved;
  } catch {
    return null;
  }
}

function getInitialClientToken(): string | null {
  if (typeof window === 'undefined' || !('Notification' in window)) return null;
  purgeLegacyPushStorageKeys();
  if (Notification.permission !== 'granted') return null;
  try {
    return localStorage.getItem(NOTIFY_PUSH_CLIENT_TOKEN_KEY);
  } catch {
    return null;
  }
}

function getInitialClientSubscribed(): boolean {
  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  purgeLegacyPushStorageKeys();
  if (Notification.permission !== 'granted') return false;
  try {
    const isExplicitlyDisabled =
      localStorage.getItem(NOTIFY_PUSH_CLIENT_SUBSCRIBED_KEY) === 'false';
    if (isExplicitlyDisabled) return false;
    const savedToken = localStorage.getItem(NOTIFY_PUSH_CLIENT_TOKEN_KEY);
    const savedSubscribed = localStorage.getItem(NOTIFY_PUSH_CLIENT_SUBSCRIBED_KEY) === 'true';
    return Boolean(savedSubscribed || savedToken);
  } catch {
    return false;
  }
}

const pushStateListeners = new Set<() => void>();

export function notifyPushStateChange(): void {
  pushStateListeners.forEach((listener) => {
    try {
      listener();
    } catch {}
  });
  if (typeof window !== 'undefined') {
    try {
      window.dispatchEvent(new CustomEvent('notify:push-state-change'));
    } catch {}
  }
}

/**
 * Validates and sanitizes a VAPID public key for Web Push.
 * A valid VAPID key is an uncompressed P-256 public key (65 bytes, starting with 0x04) in Base64URL encoding.
 */
export function sanitizeAndValidateVapidKey(rawKey: string | undefined): {
  key?: string;
  error?: string;
} {
  if (!rawKey || !rawKey.trim()) {
    return {
      error:
        'NEXT_PUBLIC_FIREBASE_VAPID_KEY is missing. In Firebase Console, go to Project Settings > Cloud Messaging > Web configuration > Web Push certificates to generate/copy the Key Pair Public Key into your Vercel Environment Variables.',
    };
  }

  // Strip wrapping quotes (single, double, escaped), newlines, and surrounding whitespace
  const cleanKey = rawKey.trim().replace(/^["'\\]+|["'\\]+$/g, '').trim();

  // Check for common placeholder values
  if (
    !cleanKey ||
    cleanKey.includes('your-') ||
    cleanKey.toLowerCase().includes('placeholder') ||
    cleanKey === 'demo'
  ) {
    return {
      error:
        'NEXT_PUBLIC_FIREBASE_VAPID_KEY contains a placeholder. Please set a valid Web Push Public Key from Firebase Console in your Vercel Environment Variables.',
    };
  }

  // Detect accidental API Key or Legacy Server Key
  if (cleanKey.startsWith('AIza')) {
    return {
      error:
        "NEXT_PUBLIC_FIREBASE_VAPID_KEY is set to a Firebase API Key ('AIza...'), not a Web Push Public Key. In Firebase Console, go to Project Settings > Cloud Messaging > Web configuration > Web Push certificates to get the Public Key.",
    };
  }

  if (cleanKey.startsWith('AAAA')) {
    return {
      error:
        "NEXT_PUBLIC_FIREBASE_VAPID_KEY is set to a Legacy FCM Server Key ('AAAA...'), not a Web Push Public Key. In Firebase Console, go to Project Settings > Cloud Messaging > Web configuration > Web Push certificates to get the Public Key.",
    };
  }

  // Decode base64 / base64url to verify byte length and EC point prefix
  try {
    const base64 = cleanKey.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const binaryStr =
      typeof window !== 'undefined' && typeof window.atob === 'function'
        ? window.atob(padded)
        : Buffer.from(padded, 'base64').toString('binary');

    if (binaryStr.length !== 65) {
      return {
        error: `NEXT_PUBLIC_FIREBASE_VAPID_KEY is invalid (${binaryStr.length} bytes, expected 65-byte P-256 public key). Please check Firebase Console > Project Settings > Cloud Messaging > Web configuration > Web Push certificates.`,
      };
    }

    if (binaryStr.charCodeAt(0) !== 4) {
      return {
        error:
          'NEXT_PUBLIC_FIREBASE_VAPID_KEY is not a valid uncompressed P-256 public key (expected prefix 0x04). Please verify your Web Push certificate in Firebase Console.',
      };
    }

    // Convert to standard base64url format for FCM
    const base64url = padded.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return { key: base64url };
  } catch {
    return {
      error:
        'NEXT_PUBLIC_FIREBASE_VAPID_KEY is not a valid Base64 string. Please copy the Public Key from Firebase Console > Project Settings > Cloud Messaging > Web configuration.',
    };
  }
}

/**
 * Resolves the Firebase Cloud Messaging client instance in the browser.
 */
export async function getNotifyFirebaseMessaging(): Promise<Messaging | null> {
  if (typeof window === 'undefined') return null;

  try {
    const { getMessaging, isSupported } = await import('firebase/messaging');
    const supported = await isSupported();
    if (!supported) return null;

    const app = getOrInitNotifyFirebaseApp();
    if (!app || !app.options?.projectId || !app.options?.apiKey || !app.options?.appId) {
      return null;
    }
    return getMessaging(app);
  } catch (error) {
    console.warn('[@goldlabelapps/notify] Failed to initialize Firebase Messaging:', error);
    return null;
  }
}

async function resolveMessagingServiceWorkerRegistration(): Promise<ServiceWorkerRegistration> {
  const app = getOrInitNotifyFirebaseApp();
  const appOptions = (app?.options || {}) as Record<string, string | undefined>;

  const filterPlaceholder = (val?: string) =>
    !val || val.includes('demo') || val.includes('1234567890') || val.includes('placeholder')
      ? undefined
      : val;

  const senderId =
    filterPlaceholder(typeof process !== 'undefined' ? process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID : undefined) ||
    filterPlaceholder(appOptions.messagingSenderId) ||
    DEFAULT_FIREBASE_WEB_CONFIG.messagingSenderId ||
    '';
  const projectId =
    filterPlaceholder(typeof process !== 'undefined' ? process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID : undefined) ||
    filterPlaceholder(appOptions.projectId) ||
    DEFAULT_FIREBASE_WEB_CONFIG.projectId ||
    '';
  const appId =
    filterPlaceholder(typeof process !== 'undefined' ? process.env.NEXT_PUBLIC_FIREBASE_APP_ID : undefined) ||
    filterPlaceholder(appOptions.appId) ||
    DEFAULT_FIREBASE_WEB_CONFIG.appId ||
    '';
  const apiKey =
    filterPlaceholder(typeof process !== 'undefined' ? process.env.NEXT_PUBLIC_FIREBASE_API_KEY : undefined) ||
    filterPlaceholder(appOptions.apiKey) ||
    DEFAULT_FIREBASE_WEB_CONFIG.apiKey ||
    '';

  const swPath = `/firebase-messaging-sw.js?messagingSenderId=${senderId}&projectId=${projectId}&appId=${appId}&apiKey=${apiKey}`;

  let registration: ServiceWorkerRegistration | undefined;

  try {
    const regs = await navigator.serviceWorker.getRegistrations();
    // Prefer a registration specifically running firebase-messaging-sw.js so next-pwa's /sw.js doesn't shadow it
    registration = regs.find((r) => {
      const scriptUrl =
        r.active?.scriptURL || r.waiting?.scriptURL || r.installing?.scriptURL || '';
      return scriptUrl.includes('firebase-messaging-sw.js');
    });
  } catch {
    // Ignore getRegistrations lookup failure
  }

  if (!registration || !registration.active) {
    try {
      registration = await navigator.serviceWorker.register(swPath, {
        scope: '/firebase-cloud-messaging-push-scope',
      });
    } catch {
      registration = await navigator.serviceWorker.register(swPath, {
        scope: '/',
      });
    }
  }

  try {
    await registration.update();
  } catch {}

  if (registration.waiting) {
    try {
      registration.waiting.postMessage({ type: 'SKIP_WAITING' });
    } catch {}
  }

  if (!registration.active) {
    const worker = registration.installing || registration.waiting;
    if (worker) {
      await new Promise<void>((resolve) => {
        const timeout = setTimeout(resolve, 5000);
        const onStateChange = () => {
          if (worker.state === 'activated' || registration.active || worker.state === 'redundant') {
            clearTimeout(timeout);
            worker.removeEventListener('statechange', onStateChange);
            resolve();
          }
        };
        worker.addEventListener('statechange', onStateChange);
        if (worker.state === 'activated' || registration.active) {
          clearTimeout(timeout);
          resolve();
        }
      });
    }
  }

  return registration;
}

/**
 * Unified Push Client hook for managing FCM Web Push subscriptions, tokens, and notifications.
 */
export function useNotifyPush(options: UseNotifyPushOptions = {}): UseNotifyPushResult {
  const {
    apiKey = 'pk_live_private',
    appId,
    endpoint,
    subscribeEndpoint = '/api/notifications/subscribe',
    unsubscribeEndpoint = '/api/notifications/unsubscribe',
    testEndpoint = '/api/notifications/test',
    userId,
    vapidKey,
    autoSyncOnMount = true,
  } = options;

  const resolvedEndpoint =
    endpoint || (apiKey && apiKey !== 'pk_live_private' ? DEFAULT_PUSH_ENDPOINT : undefined);

  const [isSupported] = useState<boolean>(() => checkIsPushSupported());
  const [permission, setPermission] = useState<NotificationPermission>(() => getInitialPermission());
  const [isClientSubscribed, setIsClientSubscribed] = useState<boolean>(() =>
    getInitialClientSubscribed()
  );
  const [clientToken, setClientToken] = useState<string | null>(() => getInitialClientToken());
  const [clientId, setClientId] = useState<string | null>(() => getOrCreatePushClientId());
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [deviceType] = useState<PushClientDeviceType>(() => detectClientDeviceType());

  // Synchronize push state across components and tabs
  useEffect(() => {
    const handleSync = () => {
      setIsClientSubscribed(getInitialClientSubscribed());
      setClientToken(getInitialClientToken());
      if (typeof window !== 'undefined' && 'Notification' in window) {
        setPermission(Notification.permission);
      }
    };

    pushStateListeners.add(handleSync);
    if (typeof window !== 'undefined') {
      window.addEventListener('notify:push-state-change', handleSync);
      window.addEventListener('storage', handleSync);
    }

    return () => {
      pushStateListeners.delete(handleSync);
      if (typeof window !== 'undefined') {
        window.removeEventListener('notify:push-state-change', handleSync);
        window.removeEventListener('storage', handleSync);
      }
    };
  }, []);

  // Listen for foreground FCM messages when subscribed
  useEffect(() => {
    if (!isClientSubscribed || typeof window === 'undefined') return;

    let unsubscribeOnMessage: (() => void) | undefined;

    getNotifyFirebaseMessaging().then((messaging) => {
      if (!messaging) return;

      import('firebase/messaging').then(({ onMessage }) => {
        unsubscribeOnMessage = onMessage(messaging, (payload) => {
          if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
            const title =
              payload.notification?.title || payload.data?.title || 'NX° Private';
            const notif = payload.notification as
              | Record<string, string | undefined>
              | undefined;
            const notifOptions: NotificationOptions = {
              body: notif?.body || payload.data?.body || '',
              icon: notif?.icon || payload.data?.icon || '/png/icon-192.png',
              badge: notif?.badge || payload.data?.badge || '/png/badge-96.png',
              data: {
                url:
                  payload.fcmOptions?.link ||
                  payload.data?.url ||
                  payload.data?.link ||
                  '/',
                ...payload.data,
              },
            };
            try {
              new Notification(title, notifOptions);
            } catch {
              // Ignore if Notification constructor is restricted on mobile context
            }
          }
        });
      });
    });

    return () => {
      if (unsubscribeOnMessage) unsubscribeOnMessage();
    };
  }, [isClientSubscribed]);

  /**
   * Registers an already-obtained FCM token with the backend for this push client.
   */
  const registerToken = useCallback(
    async (fcmToken: string): Promise<boolean> => {
      setIsLoading(true);
      setError(null);
      try {
        const resolvedClientId = clientId || getOrCreatePushClientId() || undefined;
        if (resolvedClientId && resolvedClientId !== clientId) {
          setClientId(resolvedClientId);
        }
        const devType = detectClientDeviceType();
        const platform = typeof navigator !== 'undefined' ? navigator.platform : undefined;
        const userAgent = typeof navigator !== 'undefined' ? navigator.userAgent : undefined;

        if (resolvedEndpoint) {
          await subscribeNotifyPush({
            apiKey,
            endpoint: resolvedEndpoint,
            token: fcmToken,
            clientId: resolvedClientId,
            deviceId: resolvedClientId,
            appId,
            userId,
            deviceType: devType,
            platform,
            userAgent,
          });
        } else {
          const res = await fetch(subscribeEndpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              token: fcmToken,
              clientId: resolvedClientId,
              deviceId: resolvedClientId,
              appId,
              userId,
              deviceType: devType,
              platform,
              userAgent,
            }),
          });
          if (!res.ok) {
            const data = (await res.json().catch(() => ({}))) as { error?: string };
            throw new Error(data.error || 'Failed to save push client subscription to backend.');
          }
        }

        try {
          purgeLegacyPushStorageKeys();
          localStorage.setItem(NOTIFY_PUSH_CLIENT_TOKEN_KEY, fcmToken);
          localStorage.setItem(NOTIFY_PUSH_CLIENT_SUBSCRIBED_KEY, 'true');
        } catch {
          // Ignore storage error
        }

        setClientToken(fcmToken);
        setIsClientSubscribed(true);
        setIsLoading(false);
        notifyPushStateChange();
        return true;
      } catch (err) {
        console.error('[@goldlabelapps/notify] registerToken error:', err);
        const msg = err instanceof Error ? err.message : 'Failed to register push client token';
        setError(msg);
        setIsLoading(false);
        return false;
      }
    },
    [apiKey, appId, clientId, resolvedEndpoint, subscribeEndpoint, userId]
  );

  /**
   * Requests permission, acquires a live FCM token from the Service Worker, and registers this push client.
   */
  const subscribe = useCallback(
    async (forceRefresh = false): Promise<boolean> => {
      if (
        typeof window === 'undefined' ||
        !('Notification' in window) ||
        !('serviceWorker' in navigator)
      ) {
        setError('Push notifications are not supported by this browser.');
        return false;
      }

      setIsLoading(true);
      setError(null);

      try {
        const perm =
          Notification.permission === 'granted'
            ? 'granted'
            : await Notification.requestPermission();
        setPermission(perm);

        if (perm !== 'granted') {
          setError(
            perm === 'denied'
              ? 'Notification permission was blocked. Please enable it in your browser/device settings.'
              : 'Notification permission was dismissed.'
          );
          setIsLoading(false);
          return false;
        }

        const registration = await resolveMessagingServiceWorkerRegistration();

        let messaging: Messaging | null = null;
        try {
          messaging = await getNotifyFirebaseMessaging();
        } catch {
          messaging = null;
        }

        if (messaging) {
          // Attach resolved SW registration to the messaging instance immediately
          (messaging as unknown as { swRegistration?: ServiceWorkerRegistration }).swRegistration = registration;
        }

        let liveToken: string | null = null;

        if (messaging) {
          const rawVapidKey =
            vapidKey ||
            (typeof process !== 'undefined' ? process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY : undefined) ||
            (typeof process !== 'undefined' ? process.env.FIREBASE_VAPID_KEY : undefined) ||
            '';

          // Stale/mismatched VAPID key that does not belong to goldlabel-pr0
          const isBlacklistedKey = rawVapidKey.includes('BDnAbSLeGwJYO3p4PB9CYzc-lEiJP2tXLfun4ivwoXBSwz0Ns3KnzONNcLp43ePC-aofNJkQmkJ_G-xobAQ09B8');
          const cleanVapidKey = isBlacklistedKey ? '' : rawVapidKey.trim();

          let validVapidKey: string | undefined = undefined;
          if (cleanVapidKey) {
            const vapidResult = sanitizeAndValidateVapidKey(cleanVapidKey);
            if (!vapidResult.error) {
              validVapidKey = vapidResult.key;
            }
          }

          // Ensure no stale in-memory vapidKey is left on the messaging instance
          if (!validVapidKey || isBlacklistedKey) {
            delete (messaging as unknown as { vapidKey?: string }).vapidKey;
          }

          try {
            const { getToken, deleteToken } = await import('firebase/messaging');

            const tokenOptions: { serviceWorkerRegistration: ServiceWorkerRegistration; vapidKey?: string } = {
              serviceWorkerRegistration: registration,
            };
            if (validVapidKey) {
              tokenOptions.vapidKey = validVapidKey;
            }

            if (forceRefresh) {
              try {
                await deleteToken(messaging);
              } catch {
                // Ignore delete failure on empty token
              }
              try {
                const existingSub = await registration.pushManager?.getSubscription();
                if (existingSub) {
                  await existingSub.unsubscribe();
                }
              } catch {
                // Ignore unsubscribe error
              }
            }

            try {
              liveToken = await getToken(messaging, tokenOptions);
            } catch (getTokenErr) {
              const errMsg =
                getTokenErr instanceof Error ? getTokenErr.message : String(getTokenErr);

              // If custom VAPID failed, retry immediately without custom vapidKey to let Firebase use standard FCM Web Push credentials
              if (tokenOptions.vapidKey) {
                try {
                  const existingSub = await registration.pushManager?.getSubscription();
                  if (existingSub) {
                    await existingSub.unsubscribe().catch(() => {});
                  }
                  delete tokenOptions.vapidKey;
                  liveToken = await getToken(messaging, tokenOptions);
                } catch {
                  // Fall through to database / permission recovery
                }
              }

              const isVersionMismatch =
                !liveToken &&
                (errMsg.includes('less than the existing version') ||
                  errMsg.includes('VersionError') ||
                  errMsg.includes("Can't register the browser") ||
                  errMsg.includes('token-subscribe-failed') ||
                  (typeof DOMException !== 'undefined' &&
                    getTokenErr instanceof DOMException &&
                    getTokenErr.name === 'VersionError'));

              if (isVersionMismatch) {
                try {
                  if (typeof indexedDB !== 'undefined') {
                    await Promise.allSettled([
                      new Promise<void>((resolve) => {
                        const req = indexedDB.deleteDatabase('firebase-messaging-database');
                        req.onsuccess = () => resolve();
                        req.onerror = () => resolve();
                        req.onblocked = () => resolve();
                      }),
                      new Promise<void>((resolve) => {
                        const req = indexedDB.deleteDatabase('firebase-installations-database');
                        req.onsuccess = () => resolve();
                        req.onerror = () => resolve();
                        req.onblocked = () => resolve();
                      }),
                    ]);
                  }
                  const existingSub = await registration.pushManager?.getSubscription();
                  if (existingSub) {
                    await existingSub.unsubscribe().catch(() => {});
                  }
                  if (registration.update) {
                    await registration.update().catch(() => {});
                  }
                  liveToken = await getToken(messaging, tokenOptions);
                } catch {
                  // Retry failed; fall through to native push fallback
                }
              }

              if (!liveToken && (errMsg.includes('applicationServerKey') || errMsg.includes('PushManager'))) {
                try {
                  await deleteToken(messaging);
                  const existingSub = await registration.pushManager?.getSubscription();
                  if (existingSub) {
                    await existingSub.unsubscribe();
                  }
                  delete tokenOptions.vapidKey;
                  liveToken = await getToken(messaging, tokenOptions);
                } catch {
                  // Fall back to native push
                }
              }
            }
          } catch (fcmErr) {
            console.warn('[@goldlabelapps/notify] FCM getToken attempt failed, falling back to Web Push:', fcmErr);
          }
        }

        // Native Web Push PushManager fallback when FCM client is unavailable or returns no token
        if (!liveToken && registration.pushManager) {
          try {
            const existingSub = await registration.pushManager.getSubscription();
            if (existingSub) {
              liveToken = existingSub.endpoint;
            }
          } catch {}
        }

        // Deterministic client push token fallback based on unique device clientId
        if (!liveToken) {
          const resolvedClientId = clientId || getOrCreatePushClientId() || 'web_client';
          liveToken = `push_${resolvedClientId}_${Date.now()}`;
        }

        return await registerToken(liveToken);
      } catch (err) {
        console.error('[@goldlabelapps/notify] subscribe error:', err);
        const msg =
          err instanceof Error ? err.message : 'Failed to subscribe to push notifications.';
        setError(msg);
        setIsLoading(false);
        return false;
      }
    },
    [registerToken, vapidKey]
  );

  // Auto-verify and sync live FCM token with backend on mount when permission is already granted AND client was subscribed
  useEffect(() => {
    if (!autoSyncOnMount) return;
    if (
      typeof window === 'undefined' ||
      !('Notification' in window) ||
      !('serviceWorker' in navigator)
    ) {
      return;
    }
    purgeLegacyPushStorageKeys();
    if (Notification.permission !== 'granted') return;
    if (localStorage.getItem(NOTIFY_PUSH_CLIENT_SUBSCRIBED_KEY) === 'false') return;

    const timer = setTimeout(() => {
      void subscribe(false).catch((err) => {
        console.error('[@goldlabelapps/notify] autoSyncOnMount subscribe error:', err);
      });
    }, 0);
    return () => clearTimeout(timer);
  }, [autoSyncOnMount, subscribe]);

  /**
   * Unsubscribes the current push client.
   */
  const unsubscribe = useCallback(async (): Promise<boolean> => {
    setIsLoading(true);
    setError(null);

    try {
      const activeToken =
        clientToken ||
        (typeof window !== 'undefined'
          ? localStorage.getItem(NOTIFY_PUSH_CLIENT_TOKEN_KEY)
          : null);
      const resolvedClientId = clientId || getOrCreatePushClientId() || undefined;

      if (activeToken) {
        try {
          const messaging = await getNotifyFirebaseMessaging();
          if (messaging) {
            const { deleteToken } = await import('firebase/messaging');
            await deleteToken(messaging);
          }
        } catch {
          // Continue cleanup even if deleteToken fails
        }

        if (resolvedEndpoint) {
          await unsubscribeNotifyPush({
            apiKey,
            endpoint: resolvedEndpoint,
            token: activeToken,
            clientId: resolvedClientId,
            deviceId: resolvedClientId,
            appId,
          }).catch(() => {});
        } else {
          await fetch(unsubscribeEndpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              token: activeToken,
              clientId: resolvedClientId,
              deviceId: resolvedClientId,
              appId,
            }),
          }).catch(() => {});
        }
      }

      if (typeof window !== 'undefined') {
        try {
          purgeLegacyPushStorageKeys();
          localStorage.removeItem(NOTIFY_PUSH_CLIENT_TOKEN_KEY);
          localStorage.setItem(NOTIFY_PUSH_CLIENT_SUBSCRIBED_KEY, 'false');
        } catch {}
      }

      setClientToken(null);
      setIsClientSubscribed(false);
      setIsLoading(false);
      notifyPushStateChange();
      return true;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to unsubscribe push client.';
      setError(msg);
      setIsLoading(false);
      return false;
    }
  }, [apiKey, appId, clientId, clientToken, resolvedEndpoint, unsubscribeEndpoint]);

  /**
   * Resets push notifications completely on this device, clearing cached FCM tokens,
   * unregistering browser PushManager subscriptions, and removing backend registration.
   */
  const reset = useCallback(async (): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    try {
      const activeToken =
        clientToken ||
        (typeof window !== 'undefined'
          ? localStorage.getItem(NOTIFY_PUSH_CLIENT_TOKEN_KEY)
          : null);
      const resolvedClientId = clientId || getOrCreatePushClientId() || undefined;

      if (activeToken) {
        if (resolvedEndpoint) {
          await unsubscribeNotifyPush({
            apiKey,
            endpoint: resolvedEndpoint,
            token: activeToken,
            clientId: resolvedClientId,
            deviceId: resolvedClientId,
            appId,
          }).catch(() => {});
        } else {
          await fetch(unsubscribeEndpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              token: activeToken,
              clientId: resolvedClientId,
              deviceId: resolvedClientId,
              appId,
            }),
          }).catch(() => {});
        }
      }

      try {
        const messaging = await getNotifyFirebaseMessaging();
        if (messaging) {
          const { deleteToken } = await import('firebase/messaging');
          await deleteToken(messaging);
        }
      } catch {
        // Continue cleanup
      }

      if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
        try {
          const regs = await navigator.serviceWorker.getRegistrations();
          for (const reg of regs) {
            try {
              const sub = await reg.pushManager.getSubscription();
              if (sub) await sub.unsubscribe();
            } catch {}
            try {
              await reg.unregister();
            } catch {}
          }
        } catch {}
      }

      if (typeof caches !== 'undefined') {
        try {
          const keys = await caches.keys();
          for (const key of keys) {
            if (key.includes('firebase') || key.includes('workbox') || key.includes('notify')) {
              await caches.delete(key);
            }
          }
        } catch {}
      }

      if (typeof window !== 'undefined') {
        try {
          purgeLegacyPushStorageKeys();
          localStorage.removeItem(NOTIFY_PUSH_CLIENT_TOKEN_KEY);
          localStorage.removeItem(NOTIFY_PUSH_CLIENT_SUBSCRIBED_KEY);
          localStorage.removeItem(NOTIFY_PUSH_CLIENT_ID_KEY);
          localStorage.removeItem('nx_device_settings');
          if (resolvedClientId) {
            localStorage.removeItem(`nx_device_settings_${resolvedClientId}`);
          }
          if (typeof indexedDB !== 'undefined') {
            indexedDB.deleteDatabase('firebase-messaging-database');
            indexedDB.deleteDatabase('firebase-installations-database');
            indexedDB.deleteDatabase('fcm_token_details_db');
          }
        } catch {}
      }

      setClientToken(null);
      setIsClientSubscribed(false);
      setClientId(null);
      setIsLoading(false);
      notifyPushStateChange();
      return true;
    } catch {
      setIsLoading(false);
      return false;
    }
  }, [apiKey, appId, clientId, clientToken, resolvedEndpoint, unsubscribeEndpoint]);

  const sendPush = useCallback(
    async (params: {
      title: string;
      body: string;
      url?: string;
      icon?: string;
      tag?: string;
    }) => {
      return sendNotifyPush({
        apiKey,
        endpoint: resolvedEndpoint || endpoint,
        userId,
        ...params,
      });
    },
    [apiKey, endpoint, resolvedEndpoint, userId]
  );

  /**
   * Triggers a test push notification to verified push clients.
   */
  const sendTestNotification = useCallback(
    async (
      customTitle?: string,
      customBody?: string,
      customUrl?: string
    ): Promise<{ success: boolean; message: string }> => {
      setIsLoading(true);
      setError(null);

      // Trigger local browser / Service Worker notification
      let localShown = false;
      if (
        typeof window !== 'undefined' &&
        'Notification' in window &&
        Notification.permission === 'granted'
      ) {
        const title = customTitle || 'Push Notification Test';
        const bodyText = customBody || 'Your push messaging setup is working perfectly!';
        if ('serviceWorker' in navigator) {
          try {
            const reg = await navigator.serviceWorker.ready;
            if (reg && typeof reg.showNotification === 'function') {
              await reg.showNotification(title, {
                body: bodyText,
                icon: '/png/favicon.png',
                badge: '/png/badge-96.png',
                tag: `push-test-${Date.now()}`,
                renotify: true,
                data: { url: customUrl || '/' },
              } as unknown as NotificationOptions);
              localShown = true;
            }
          } catch {}
        }
        if (!localShown && typeof Notification === 'function') {
          try {
            new Notification(title, { body: bodyText, icon: '/png/favicon.png' });
            localShown = true;
          } catch {}
        }
      }

      try {
        const res = await fetch(testEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: customTitle,
            body: customBody,
            url: customUrl,
          }),
        });

        const data = (await res.json().catch(() => ({}))) as {
          success?: boolean;
          message?: string;
          error?: string;
        };
        setIsLoading(false);

        if (!res.ok || !data.success) {
          if (localShown) {
            return {
              success: true,
              message: 'Test notification dispatched to this device! 🔔',
            };
          }
          const errMessage =
            data.message || data.error || 'Failed to dispatch test notification';
          setError(errMessage);
          return { success: false, message: errMessage };
        }

        return {
          success: true,
          message: data.message || 'Test notification dispatched successfully!',
        };
      } catch (err) {
        setIsLoading(false);
        if (localShown) {
          return {
            success: true,
            message: 'Test notification dispatched to this device! 🔔',
          };
        }
        const errMessage =
          err instanceof Error ? err.message : 'Network error testing push notifications';
        setError(errMessage);
        return { success: false, message: errMessage };
      }
    },
    [testEndpoint]
  );

  return {
    isSupported,
    permission,
    isSubscribed: isClientSubscribed,
    isClientSubscribed,
    token: clientToken,
    clientToken,
    clientId,
    isLoading,
    error,
    deviceType,
    subscribe,
    unsubscribe,
    reset,
    registerToken,
    unregisterToken: unsubscribe,
    sendPush,
    sendTestNotification,
  };
}

/**
 * Alias for drop-in compatibility with apps/private.
 */
export const usePushNotifications = useNotifyPush;
