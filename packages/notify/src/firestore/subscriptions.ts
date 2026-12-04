import { getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import {
  collection,
  doc,
  query,
  orderBy,
  limit,
  where,
  onSnapshot,
  setDoc,
  getFirestore,
  serverTimestamp,
  type Firestore,
  type Unsubscribe,
  type QueryConstraint,
} from 'firebase/firestore';
import { DEFAULT_FIREBASE_WEB_CONFIG } from '../constants';

export interface NotifyClientEventPayload {
  type?: 'message' | 'reload' | 'redirect' | 'augment' | 'status' | string;
  title?: string;
  message?: string;
  url?: string;
  timestamp?: string | number;
  [key: string]: unknown;
}

export interface NotifyFingerprintDoc {
  id: string;
  deviceId: string;
  fingerprintId?: string;
  fingerprint?: unknown;
  visitorId?: string | null;
  browser?: Record<string, unknown>;
  os?: Record<string, unknown> | null;
  device?: Record<string, unknown> | null;
  screen?: Record<string, unknown>;
  locale?: Record<string, unknown>;
  geo?: Record<string, unknown> | null;
  ip?: string | null;
  origin?: string | null;
  referer?: string | null;
  lastSeenPath?: string | null;
  routes?: string[];
  history?: unknown[];
  pingCount?: number;
  seen?: boolean;
  name?: string;
  avatarUrl?: string;
  avatar?: string;
  notes?: string;
  tags?: string[];
  status?: string;
  clientEvent?: NotifyClientEventPayload | null;
  metadata?: Record<string, unknown> | null;
  pageMetadata?: Record<string, unknown> | null;
  firstSeen?: unknown;
  lastSeen?: unknown;
  updatedAt?: unknown;
  [key: string]: unknown;
}

export interface NotifyFingerprintEvent {
  deviceId: string;
  changedFields: string[];
  previous: NotifyFingerprintDoc;
  current: NotifyFingerprintDoc;
  summary: string;
  timestamp: number;
}

const OPERATOR_WATCHED_FIELDS = [
  'name',
  'status',
  'notes',
  'tags',
  'avatarUrl',
  'avatar',
  'clientEvent',
] as const;

/**
 * Compares two consecutive snapshots of a fingerprint document to detect changes saved by an operator in `private`.
 * Ignores routine telemetry heartbeat fields (`lastSeen`, `pingCount`, `history`, `clientTimestamp`).
 */
export function detectFingerprintEvent(
  prev: NotifyFingerprintDoc | null,
  next: NotifyFingerprintDoc | null
): NotifyFingerprintEvent | null {
  if (!prev || !next || prev.deviceId !== next.deviceId) return null;

  const changedFields: string[] = [];

  for (const field of OPERATOR_WATCHED_FIELDS) {
    const prevVal = prev[field];
    const nextVal = next[field];
    if (JSON.stringify(prevVal ?? null) !== JSON.stringify(nextVal ?? null)) {
      changedFields.push(field);
    }
  }

  if (changedFields.length === 0) return null;

  let summary = 'Device profile updated';
  if (changedFields.includes('clientEvent') && next.clientEvent?.message) {
    summary = String(next.clientEvent.message);
  } else if (changedFields.includes('name') && next.name) {
    summary = `Device named "${next.name}"`;
  } else if (changedFields.includes('notes') && next.notes) {
    summary = `Note: ${next.notes}`;
  } else if (changedFields.includes('status') && next.status) {
    summary = `Device status changed to "${next.status}"`;
  } else if (changedFields.includes('tags') && Array.isArray(next.tags)) {
    summary = `Tags updated: ${next.tags.join(', ') || 'cleared'}`;
  }

  return {
    deviceId: next.deviceId,
    changedFields,
    previous: prev,
    current: next,
    summary,
    timestamp: Date.now(),
  };
}

export interface NotifyMessageDoc {
  id: string;
  appId?: string | null;
  appName?: string | null;
  appSlug?: string | null;
  appIcon?: string | null;
  channel: string;
  to?: string | string[] | null;
  userId?: string | null;
  deviceId?: string | null;
  title: string;
  subject?: string;
  body: string;
  url?: string;
  icon?: string;
  tag?: string;
  data?: Record<string, unknown> | null;
  metadata?: Record<string, unknown> | null;
  read: boolean;
  seen?: boolean;
  status?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

function resolveEnvOrFallback(val: string | undefined, fallback: string): string {
  const trimmed = val?.trim();
  if (!trimmed || trimmed.startsWith('demo-') || trimmed.startsWith('your-')) {
    return fallback;
  }
  return trimmed;
}

/**
 * Resolves an existing or environment-configured client FirebaseApp instance.
 */
export function getOrInitNotifyFirebaseApp(): FirebaseApp | undefined {
  try {
    const isLegitApp = (a?: FirebaseApp) => {
      if (!a) return false;
      const pid = (a.options as Record<string, string | undefined>)?.projectId;
      return Boolean(pid && !pid.includes("demo"));
    };

    if (typeof window !== 'undefined') {
      const win = window as unknown as Record<string, unknown>;
      const winApp =
        (win.firebaseApp as FirebaseApp | undefined) ||
        (win.__FIREBASE_APP__ as FirebaseApp | undefined);
      if (isLegitApp(winApp)) return winApp;
    }

    const apps = getApps();
    const validApp = apps.find(isLegitApp);
    if (validApp) {
      return validApp;
    }

    if (typeof window !== 'undefined') {
      const apiKey = resolveEnvOrFallback(
        typeof process !== 'undefined' ? process.env.NEXT_PUBLIC_FIREBASE_API_KEY : undefined,
        DEFAULT_FIREBASE_WEB_CONFIG.apiKey
      );
      const authDomain = resolveEnvOrFallback(
        typeof process !== 'undefined' ? process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN : undefined,
        DEFAULT_FIREBASE_WEB_CONFIG.authDomain
      );
      const projectId = resolveEnvOrFallback(
        typeof process !== 'undefined' ? process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID : undefined,
        DEFAULT_FIREBASE_WEB_CONFIG.projectId
      );
      const storageBucket = resolveEnvOrFallback(
        typeof process !== 'undefined' ? process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET : undefined,
        DEFAULT_FIREBASE_WEB_CONFIG.storageBucket
      );
      const messagingSenderId = resolveEnvOrFallback(
        typeof process !== 'undefined' ? process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID : undefined,
        DEFAULT_FIREBASE_WEB_CONFIG.messagingSenderId
      );
      const appId = resolveEnvOrFallback(
        typeof process !== 'undefined' ? process.env.NEXT_PUBLIC_FIREBASE_APP_ID : undefined,
        DEFAULT_FIREBASE_WEB_CONFIG.appId
      );

      if (!projectId || !apiKey) {
        return undefined;
      }

      const app = initializeApp({
        apiKey,
        authDomain,
        projectId,
        storageBucket,
        messagingSenderId,
        appId,
      });

      const win = window as unknown as Record<string, unknown>;
      win.firebaseApp = app;
      return app;
    }
  } catch {
    // Firebase app initialization unavailable
  }
  return undefined;
}

/**
 * Resolves an existing or environment-configured client Firestore instance.
 */
export function getOrInitNotifyFirestore(dbProp?: Firestore): Firestore | undefined {
  if (dbProp) return dbProp;

  if (typeof window !== 'undefined') {
    const win = window as unknown as Record<string, unknown>;
    const winDb =
      (win.firebaseDb as Firestore | undefined) ||
      (win.db as Firestore | undefined) ||
      (win.__FIREBASE_DB__ as Firestore | undefined);
    if (winDb) return winDb;
  }

  try {
    const app = getOrInitNotifyFirebaseApp();
    if (app) {
      const db = getFirestore(app);
      if (typeof window !== 'undefined') {
        (window as unknown as { firebaseDb?: Firestore }).firebaseDb = db;
      }
      return db;
    }
  } catch {
    // Firestore unavailable or not initialized
  }

  return undefined;
}

/**
 * Extracts a millisecond timestamp from a Firestore Timestamp, Date, number, or ISO string.
 */
export function getDocTimestampMs(val: unknown): number | null {
  if (!val) return null;
  if (typeof val === 'number') return val;
  if (typeof val === 'string') {
    const parsed = Date.parse(val);
    return isNaN(parsed) ? null : parsed;
  }
  if (typeof val === 'object' && val !== null) {
    if ('toMillis' in val && typeof (val as { toMillis: () => number }).toMillis === 'function') {
      return (val as { toMillis: () => number }).toMillis();
    }
    if ('seconds' in val && typeof (val as { seconds: number }).seconds === 'number') {
      return (val as { seconds: number }).seconds * 1000;
    }
    if ('_seconds' in val && typeof (val as { _seconds: number })._seconds === 'number') {
      return (val as { _seconds: number })._seconds * 1000;
    }
  }
  return null;
}

/**
 * Checks whether a fingerprint/device doc has been updated within `thresholdMs` (default 35s).
 */
export function isFingerprintLive(docData: NotifyFingerprintDoc, thresholdMs = 35_000): boolean {
  const ms =
    getDocTimestampMs(docData.lastSeen) ??
    getDocTimestampMs(docData.updatedAt) ??
    getDocTimestampMs(docData.clientTimestamp);
  if (!ms) return false;
  return Date.now() - ms <= thresholdMs;
}

export interface SubscribeFingerprintsOptions {
  db?: Firestore;
  collectionName?: 'fingerprints' | 'devices' | string;
  limitCount?: number;
  onUpdate: (docs: NotifyFingerprintDoc[]) => void;
  onError?: (error: Error) => void;
}

/**
 * Subscribes in real time (`onSnapshot`) to the `fingerprints` (or `devices`) collection.
 */
export function subscribeToFingerprints(options: SubscribeFingerprintsOptions): Unsubscribe {
  const db = getOrInitNotifyFirestore(options.db);
  if (!db) {
    options.onError?.(new Error('[@goldlabelapps/notify] Firestore instance is not available.'));
    return () => {};
  }

  const colRef = collection(db, options.collectionName || 'fingerprints');
  const constraints: QueryConstraint[] = [];
  if (options.limitCount && options.limitCount > 0) {
    constraints.push(limit(options.limitCount));
  }
  const q = query(colRef, ...constraints);

  return onSnapshot(
    q,
    (snapshot) => {
      const items: NotifyFingerprintDoc[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        items.push({
          ...data,
          id: docSnap.id,
          deviceId: String(data.deviceId || docSnap.id),
        });
      });

      items.sort((a, b) => {
        const tB = getDocTimestampMs(b.lastSeen) ?? getDocTimestampMs(b.updatedAt) ?? 0;
        const tA = getDocTimestampMs(a.lastSeen) ?? getDocTimestampMs(a.updatedAt) ?? 0;
        return tB - tA;
      });

      options.onUpdate(items);
    },
    (err) => {
      options.onError?.(err);
    }
  );
}

export interface SubscribeFingerprintDocOptions {
  db?: Firestore;
  deviceId: string;
  collectionName?: 'fingerprints' | 'devices' | string;
  onUpdate: (doc: NotifyFingerprintDoc | null) => void;
  onError?: (error: Error) => void;
}

/**
 * Subscribes in real time (`onSnapshot`) to a single fingerprint/device document in Firestore.
 */
export function subscribeToFingerprintDoc(options: SubscribeFingerprintDocOptions): Unsubscribe {
  const db = getOrInitNotifyFirestore(options.db);
  if (!db || !options.deviceId) {
    return () => {};
  }

  const docRef = doc(db, options.collectionName || 'fingerprints', options.deviceId);
  return onSnapshot(
    docRef,
    (docSnap) => {
      if (!docSnap.exists()) {
        options.onUpdate(null);
        return;
      }
      const data = docSnap.data();
      options.onUpdate({
        ...data,
        id: docSnap.id,
        deviceId: String(data.deviceId || docSnap.id),
      });
    },
    (err) => {
      options.onError?.(err);
    }
  );
}

export interface SubscribeNotificationsOptions {
  db?: Firestore;
  collectionName?: string;
  appId?: string;
  appSlug?: string;
  userId?: string;
  deviceId?: string;
  unreadOnly?: boolean;
  limitCount?: number;
  onUpdate: (messages: NotifyMessageDoc[]) => void;
  onError?: (error: Error) => void;
}

/**
 * Subscribes in real time (`onSnapshot`) to the `notifications` collection in Firestore.
 */
export function subscribeToNotifications(options: SubscribeNotificationsOptions): Unsubscribe {
  const db = getOrInitNotifyFirestore(options.db);
  if (!db) {
    options.onError?.(new Error('[@goldlabelapps/notify] Firestore instance is not available.'));
    return () => {};
  }

  const colRef = collection(db, options.collectionName || 'notifications');
  const constraints: QueryConstraint[] = [];

  if (options.appId) {
    constraints.push(where('appId', '==', options.appId));
  } else if (options.appSlug) {
    constraints.push(where('appSlug', '==', options.appSlug));
  }
  if (options.userId) {
    constraints.push(where('userId', '==', options.userId));
  }
  if (options.deviceId) {
    constraints.push(where('deviceId', '==', options.deviceId));
  }
  if (options.unreadOnly) {
    constraints.push(where('read', '==', false));
  }
  if (options.limitCount && options.limitCount > 0) {
    constraints.push(orderBy('createdAt', 'desc'), limit(options.limitCount));
  }

  const q = query(colRef, ...constraints);

  return onSnapshot(
    q,
    (snapshot) => {
      const messages: NotifyMessageDoc[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        messages.push({
          id: docSnap.id,
          appId: (data.appId as string) || null,
          appName: (data.appName as string) || null,
          appSlug: (data.appSlug as string) || null,
          appIcon: (data.appIcon as string) || null,
          channel: String(data.channel || 'in-app'),
          to: data.to || null,
          userId: (data.userId as string) || null,
          deviceId: (data.deviceId as string) || null,
          title: String(data.title || 'Notification'),
          subject: data.subject ? String(data.subject) : undefined,
          body: String(data.body || ''),
          url: data.url ? String(data.url) : undefined,
          icon: data.icon ? String(data.icon) : undefined,
          tag: data.tag ? String(data.tag) : undefined,
          data: (data.data as Record<string, unknown>) || null,
          metadata: (data.metadata as Record<string, unknown>) || null,
          read: Boolean(data.read),
          seen: Boolean(data.seen),
          status: data.status ? String(data.status) : 'sent',
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
        });
      });

      messages.sort((a, b) => {
        const tB = getDocTimestampMs(b.createdAt) ?? getDocTimestampMs(b.updatedAt) ?? 0;
        const tA = getDocTimestampMs(a.createdAt) ?? getDocTimestampMs(a.updatedAt) ?? 0;
        return tB - tA;
      });

      options.onUpdate(messages);
    },
    (err) => {
      options.onError?.(err);
    }
  );
}

/**
 * Marks a notification document as read in Firestore.
 */
export async function markNotificationRead(
  notificationId: string,
  dbProp?: Firestore,
  collectionName = 'notifications'
): Promise<void> {
  const db = getOrInitNotifyFirestore(dbProp);
  if (!db || !notificationId) return;

  const docRef = doc(db, collectionName, notificationId);
  await setDoc(
    docRef,
    {
      read: true,
      seen: true,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}
