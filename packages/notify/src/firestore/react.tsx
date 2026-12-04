"use client";

import React, { useEffect, useState, useCallback, useRef } from 'react';
import type { Firestore } from 'firebase/firestore';
import { getPersistentDeviceId } from '../ping/fingerprint';
import {
  subscribeToFingerprints,
  subscribeToFingerprintDoc,
  subscribeToNotifications,
  markNotificationRead,
  isFingerprintLive,
  detectFingerprintEvent,
  type NotifyFingerprintDoc,
  type NotifyFingerprintEvent,
  type NotifyMessageDoc,
} from './subscriptions';

export interface UseNotifyFingerprintsOptions {
  db?: Firestore;
  collectionName?: 'fingerprints' | 'devices' | string;
  limitCount?: number;
  disabled?: boolean;
}

/**
 * React hook for subscribing in real time to Firestore `fingerprints` (or `devices`) documents.
 */
export function useNotifyFingerprints(options: UseNotifyFingerprintsOptions = {}) {
  const [fingerprints, setFingerprints] = useState<NotifyFingerprintDoc[]>([]);
  const [loading, setLoading] = useState<boolean>(!options.disabled);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (options.disabled) {
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsubscribe = subscribeToFingerprints({
      db: options.db,
      collectionName: options.collectionName,
      limitCount: options.limitCount,
      onUpdate: (docs) => {
        setFingerprints(docs);
        setLoading(false);
        setError(null);
      },
      onError: (err) => {
        setError(err);
        setLoading(false);
      },
    });

    return () => {
      unsubscribe();
    };
  }, [options.db, options.collectionName, options.limitCount, options.disabled]);

  return { fingerprints, loading, error };
}

export interface UseNotifyCurrentDeviceOptions {
  db?: Firestore;
  deviceId?: string;
  collectionName?: 'fingerprints' | 'devices' | string;
  disabled?: boolean;
  onFingerprintEvent?: (event: NotifyFingerprintEvent) => void;
}

/**
 * React hook that subscribes in real time to the current visitor's own fingerprint/device document in Firestore.
 */
export function useNotifyCurrentDevice(options: UseNotifyCurrentDeviceOptions = {}) {
  const [device, setDevice] = useState<NotifyFingerprintDoc | null>(null);
  const [lastEvent, setLastEvent] = useState<NotifyFingerprintEvent | null>(null);
  const [loading, setLoading] = useState<boolean>(!options.disabled);
  const [error, setError] = useState<Error | null>(null);
  const prevDocRef = useRef<NotifyFingerprintDoc | null>(null);
  const isFirstSnapshotRef = useRef<boolean>(true);
  const onEventRef = useRef(options.onFingerprintEvent);

  useEffect(() => {
    onEventRef.current = options.onFingerprintEvent;
  }, [options.onFingerprintEvent]);

  useEffect(() => {
    if (options.disabled || typeof window === 'undefined') {
      setLoading(false);
      return;
    }

    const resolvedDeviceId = options.deviceId || getPersistentDeviceId();
    if (!resolvedDeviceId || resolvedDeviceId === 'ssr-pending') {
      setLoading(false);
      return;
    }

    isFirstSnapshotRef.current = true;
    prevDocRef.current = null;
    setLoading(true);
    const unsubscribe = subscribeToFingerprintDoc({
      db: options.db,
      deviceId: resolvedDeviceId,
      collectionName: options.collectionName,
      onUpdate: (docData) => {
        if (!isFirstSnapshotRef.current) {
          const event = detectFingerprintEvent(prevDocRef.current, docData);
          if (event) {
            setLastEvent(event);
            onEventRef.current?.(event);
          }
        }
        isFirstSnapshotRef.current = false;
        prevDocRef.current = docData;
        setDevice(docData);
        setLoading(false);
        setError(null);
      },
      onError: (err) => {
        setError(err);
        setLoading(false);
      },
    });

    return () => {
      unsubscribe();
    };
  }, [options.db, options.deviceId, options.collectionName, options.disabled]);

  return { device, lastEvent, loading, error };
}

export interface UseNotifyMessagesOptions {
  db?: Firestore;
  collectionName?: string;
  appId?: string;
  appSlug?: string;
  userId?: string;
  deviceId?: string;
  unreadOnly?: boolean;
  limitCount?: number;
  disabled?: boolean;
  onNewMessage?: (msg: NotifyMessageDoc) => void;
}

/**
 * React hook that subscribes in real time to in-app messages/notifications in Firestore.
 */
export function useNotifyMessages(options: UseNotifyMessagesOptions = {}) {
  const [messages, setMessages] = useState<NotifyMessageDoc[]>([]);
  const [loading, setLoading] = useState<boolean>(!options.disabled);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (options.disabled) {
      setLoading(false);
      return;
    }

    const seenIds = new Set<string>();
    let isFirstSnapshot = true;

    setLoading(true);
    const unsubscribe = subscribeToNotifications({
      db: options.db,
      collectionName: options.collectionName,
      appId: options.appId,
      appSlug: options.appSlug,
      userId: options.userId,
      deviceId: options.deviceId,
      unreadOnly: options.unreadOnly,
      limitCount: options.limitCount,
      onUpdate: (items) => {
        if (!isFirstSnapshot && options.onNewMessage) {
          for (const item of items) {
            if (!seenIds.has(item.id)) {
              options.onNewMessage(item);
            }
          }
        }
        for (const item of items) {
          seenIds.add(item.id);
        }
        isFirstSnapshot = false;
        setMessages(items);
        setLoading(false);
        setError(null);
      },
      onError: (err) => {
        setError(err);
        setLoading(false);
      },
    });

    return () => {
      unsubscribe();
    };
  }, [
    options.db,
    options.collectionName,
    options.appId,
    options.appSlug,
    options.userId,
    options.deviceId,
    options.unreadOnly,
    options.limitCount,
    options.disabled,
  ]);

  const markAsRead = useCallback(
    async (notificationId: string) => {
      await markNotificationRead(notificationId, options.db, options.collectionName);
    },
    [options.db, options.collectionName]
  );

  const unreadCount = messages.filter((m) => !m.read).length;

  return {
    messages,
    unreadCount,
    loading,
    error,
    markAsRead,
  };
}

export interface NotifyRealtimeListenerProps {
  db?: Firestore;
  appId?: string;
  appSlug?: string;
  userId?: string;
  deviceId?: string;
  watchCurrentDevice?: boolean;
  disabled?: boolean;
  onMessage?: (message: NotifyMessageDoc) => void;
  onMessagesChange?: (messages: NotifyMessageDoc[]) => void;
  onDeviceChange?: (device: NotifyFingerprintDoc | null) => void;
  children?:
    | React.ReactNode
    | ((state: {
        messages: NotifyMessageDoc[];
        unreadCount: number;
        device: NotifyFingerprintDoc | null;
        markAsRead: (id: string) => Promise<void>;
      }) => React.ReactNode);
}

/**
 * Client-side component that subscribes to real-time Firestore notification and device documents.
 */
export function NotifyRealtimeListener({
  db,
  appId,
  appSlug,
  userId,
  deviceId,
  watchCurrentDevice = false,
  disabled = false,
  onMessage,
  onMessagesChange,
  onDeviceChange,
  children,
}: NotifyRealtimeListenerProps): React.JSX.Element | null {
  const { messages, unreadCount, markAsRead } = useNotifyMessages({
    db,
    appId,
    appSlug,
    userId,
    deviceId,
    disabled,
    onNewMessage: onMessage,
  });

  const { device } = useNotifyCurrentDevice({
    db,
    deviceId,
    disabled: disabled || !watchCurrentDevice,
  });

  useEffect(() => {
    onMessagesChange?.(messages);
  }, [messages, onMessagesChange]);

  useEffect(() => {
    if (watchCurrentDevice) {
      onDeviceChange?.(device);
    }
  }, [device, watchCurrentDevice, onDeviceChange]);

  if (typeof children === 'function') {
    return <>{children({ messages, unreadCount, device, markAsRead })}</>;
  }

  return children ? <>{children}</> : null;
}

export interface GodModeDashboardProps {
  title?: string;
  user?: Record<string, unknown>;
  auth?: unknown;
  db?: Firestore;
  appSlug?: string;
}

/**
 * Real-time Device & Telemetry Dashboard powered by @goldlabelapps/notify Firestore subscriptions.
 */
export function GodModeDashboard({
  title = 'Notify Device Telemetry Dashboard',
  db,
}: GodModeDashboardProps): React.JSX.Element {
  const { fingerprints, loading, error } = useNotifyFingerprints({
    db,
  });
  const { device: currentDevice } = useNotifyCurrentDevice({ db });
  const liveCount = fingerprints.filter((fp) => isFingerprintLive(fp)).length;

  return (
    <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto', fontFamily: 'sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0 }}>{title}</h1>
        <span style={{ fontSize: '0.875rem', opacity: 0.75 }}>
          Live: {liveCount} / Total: {fingerprints.length}
        </span>
      </div>

      {error && (
        <div style={{ padding: '12px', marginBottom: '16px', borderRadius: '6px', background: '#fef2f2', color: '#991b1b' }}>
          {error.message}
        </div>
      )}

      {currentDevice && (
        <div style={{ padding: '16px', marginBottom: '20px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.3)' }}>
          <strong>Current Device:</strong> <code>{currentDevice.deviceId}</code> ({String(currentDevice.browserName || 'Unknown')} on{' '}
          {String(currentDevice.osName || 'Unknown')})
        </div>
      )}

      {loading ? (
        <p>Loading live device telemetry...</p>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ textAlign: 'left', borderBottom: '1px solid rgba(148,163,184,0.3)' }}>
                <th style={{ padding: '8px' }}>Status</th>
                <th style={{ padding: '8px' }}>Device ID</th>
                <th style={{ padding: '8px' }}>App</th>
                <th style={{ padding: '8px' }}>Browser / OS</th>
                <th style={{ padding: '8px' }}>Country</th>
                <th style={{ padding: '8px' }}>Pings</th>
              </tr>
            </thead>
            <tbody>
              {fingerprints.map((fp) => {
                const live = isFingerprintLive(fp);
                return (
                  <tr key={fp.id} style={{ borderBottom: '1px solid rgba(148,163,184,0.15)' }}>
                    <td style={{ padding: '8px' }}>{live ? '🟢 Live' : '⚪ Idle'}</td>
                    <td style={{ padding: '8px' }}>
                      <code>{fp.deviceId}</code>
                    </td>
                    <td style={{ padding: '8px' }}>{String(fp.appName || fp.appSlug || '—')}</td>
                    <td style={{ padding: '8px' }}>
                      {String(fp.browserName || 'Unknown')} / {String(fp.osName || 'Unknown')}
                    </td>
                    <td style={{ padding: '8px' }}>{String(fp.countryFlag || fp.country || '—')}</td>
                    <td style={{ padding: '8px' }}>{fp.pingCount ?? 1}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

