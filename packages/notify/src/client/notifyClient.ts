import {
  DEFAULT_NOTIFY_API_BASE_URL,
  DEFAULT_EMAIL_ENDPOINT,
  DEFAULT_PUSH_ENDPOINT,
  DEFAULT_MESSAGE_ENDPOINT,
  DEFAULT_PING_ENDPOINT,
} from '../constants';
import { sendPing } from '../ping/client';
import type { PingOptions, DeviceTelemetry } from '../ping/types';
import type { EmailPayload } from '../email/types';

export interface NotifyEmailClientOptions extends EmailPayload {
  apiKey: string;
  endpoint?: string;
  event?: string;
  user?: {
    uid: string;
    email?: string | null;
    displayName?: string | null;
    createdAt?: string;
  };
  html?: string;
  text?: string;
}

export interface NotifyEmailClientResult {
  success: boolean;
  id?: string;
  simulated?: boolean;
  message?: string;
  error?: string;
}

export interface NotifyPushSendOptions {
  apiKey: string;
  endpoint?: string;
  title: string;
  body: string;
  url?: string;
  icon?: string;
  badge?: string;
  image?: string;
  tag?: string;
  data?: Record<string, string>;
  urgency?: 'high' | 'normal';
  tokens?: string[];
  userId?: string;
  appId?: string;
}

export interface NotifyPushSubscribeOptions {
  apiKey: string;
  endpoint?: string;
  token: string;
  clientId?: string;
  deviceId?: string;
  appId?: string;
  userId?: string;
  deviceType?: 'android' | 'desktop' | 'mobile' | 'ios' | 'unknown';
  userAgent?: string;
  platform?: string;
}

export interface NotifyPushResult {
  success: boolean;
  sentCount?: number;
  failureCount?: number;
  message?: string;
  error?: string;
  action?: string;
  clearedCount?: number;
}

export interface NotifyMessageOptions {
  apiKey: string;
  endpoint?: string;
  channel?: 'in-app' | 'email' | 'pwa-push' | 'firebase' | 'webhook' | 'slack' | 'whatsapp' | 'sms';
  to?: string | string[];
  userId?: string;
  deviceId?: string;
  title?: string;
  subject?: string;
  body: string;
  url?: string;
  icon?: string;
  tag?: string;
  template?: string;
  templateProps?: Record<string, unknown>;
  data?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
  alsoPush?: boolean;
  alsoEmail?: boolean;
}

export interface NotifyMessageResult {
  success: boolean;
  messageId?: string;
  channel?: string;
  error?: string;
}

/**
 * Dispatches an email request to https://private.goldlabel.pro/api/notify/email via POST with `apiKey`.
 */
export async function sendNotifyEmail(
  options: NotifyEmailClientOptions
): Promise<NotifyEmailClientResult> {
  const { endpoint = DEFAULT_EMAIL_ENDPOINT, apiKey, ...payload } = options;

  if (!apiKey) {
    throw new Error('[@goldlabelapps/notify] apiKey is required for sendNotifyEmail.');
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-API-Key': apiKey,
    },
    body: JSON.stringify({
      apiKey,
      ...payload,
    }),
  });

  const data = (await response.json().catch(() => ({}))) as {
    success?: boolean;
    severity?: string;
    message?: string;
    error?: string;
    data?: { id?: string; simulated?: boolean };
  };

  if (!response.ok || data.success === false || data.severity === 'error') {
    throw new Error(data.error || data.message || `Email request failed with status ${response.status}`);
  }

  return {
    success: true,
    id: data.data?.id,
    simulated: data.data?.simulated,
    message: data.message,
  };
}

/**
 * Dispatches a push notification request via https://private.goldlabel.pro/api/notify/push using POST with `apiKey`.
 */
export async function sendNotifyPush(
  options: NotifyPushSendOptions
): Promise<NotifyPushResult> {
  const { endpoint = DEFAULT_PUSH_ENDPOINT, apiKey, ...payload } = options;

  if (!apiKey) {
    throw new Error('[@goldlabelapps/notify] apiKey is required for sendNotifyPush.');
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-API-Key': apiKey,
    },
    body: JSON.stringify({
      apiKey,
      action: 'send',
      ...payload,
    }),
  });

  const data = (await response.json().catch(() => ({}))) as NotifyPushResult;
  if (!response.ok || data.success === false) {
    throw new Error(data.error || `Push request failed with status ${response.status}`);
  }

  return data;
}

/**
 * Registers an FCM / Web Push token via https://private.goldlabel.pro/api/notify/push using POST with `apiKey`.
 */
export async function subscribeNotifyPush(
  options: NotifyPushSubscribeOptions
): Promise<NotifyPushResult> {
  const { endpoint = DEFAULT_PUSH_ENDPOINT, apiKey, ...payload } = options;

  if (!apiKey) {
    throw new Error('[@goldlabelapps/notify] apiKey is required for subscribeNotifyPush.');
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-API-Key': apiKey,
    },
    body: JSON.stringify({
      apiKey,
      action: 'subscribe',
      ...payload,
    }),
  });

  const data = (await response.json().catch(() => ({}))) as NotifyPushResult;
  if (!response.ok || data.success === false) {
    throw new Error(data.error || `Push subscribe failed with status ${response.status}`);
  }

  return data;
}

/**
 * Unsubscribes an FCM / Web Push token via https://private.goldlabel.pro/api/notify/push using POST with `apiKey`.
 */
export async function unsubscribeNotifyPush(options: {
  apiKey: string;
  token: string;
  clientId?: string;
  deviceId?: string;
  appId?: string;
  endpoint?: string;
}): Promise<NotifyPushResult> {
  const { endpoint = DEFAULT_PUSH_ENDPOINT, apiKey, token, clientId, deviceId, appId } = options;

  if (!apiKey) {
    throw new Error('[@goldlabelapps/notify] apiKey is required for unsubscribeNotifyPush.');
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-API-Key': apiKey,
    },
    body: JSON.stringify({
      apiKey,
      action: 'unsubscribe',
      token,
      ...(clientId ? { clientId } : {}),
      ...(deviceId ? { deviceId } : {}),
      ...(appId ? { appId } : {}),
    }),
  });

  const data = (await response.json().catch(() => ({}))) as NotifyPushResult;
  if (!response.ok || data.success === false) {
    throw new Error(data.error || `Push unsubscribe failed with status ${response.status}`);
  }

  return data;
}

/**
 * Sends a real-time message (persisted in Firestore + optional push/email fanout)
 * via https://private.goldlabel.pro/api/notify/message using POST with `apiKey`.
 */
export async function sendNotifyMessage(
  options: NotifyMessageOptions
): Promise<NotifyMessageResult> {
  const { endpoint = DEFAULT_MESSAGE_ENDPOINT, apiKey, ...payload } = options;

  if (!apiKey) {
    throw new Error('[@goldlabelapps/notify] apiKey is required for sendNotifyMessage.');
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-API-Key': apiKey,
    },
    body: JSON.stringify({
      apiKey,
      ...payload,
    }),
  });

  const data = (await response.json().catch(() => ({}))) as NotifyMessageResult;
  if (!response.ok || data.success === false) {
    throw new Error(data.error || `Message request failed with status ${response.status}`);
  }

  return data;
}

export interface NotifyClientConfig {
  apiKey: string;
  baseUrl?: string;
}

/**
 * Unified client for interacting with https://private.goldlabel.pro/api/notify/* using a single app API key.
 */
export class NotifyClient {
  readonly apiKey: string;
  readonly baseUrl: string;

  constructor(config: NotifyClientConfig) {
    this.apiKey = config.apiKey;
    this.baseUrl = (config.baseUrl || DEFAULT_NOTIFY_API_BASE_URL).replace(/\/$/, '');
  }

  ping(options?: Omit<PingOptions, 'apiKey'>): Promise<DeviceTelemetry | null> {
    return sendPing({
      apiKey: this.apiKey,
      endpoint: options?.endpoint || `${this.baseUrl}/notify/ping` || DEFAULT_PING_ENDPOINT,
      ...options,
    });
  }

  email(options: Omit<NotifyEmailClientOptions, 'apiKey'>): Promise<NotifyEmailClientResult> {
    return sendNotifyEmail({
      apiKey: this.apiKey,
      endpoint: options.endpoint || `${this.baseUrl}/notify/email`,
      ...options,
    });
  }

  push(options: Omit<NotifyPushSendOptions, 'apiKey'>): Promise<NotifyPushResult> {
    return sendNotifyPush({
      apiKey: this.apiKey,
      endpoint: options.endpoint || `${this.baseUrl}/notify/push`,
      ...options,
    });
  }

  subscribePush(options: Omit<NotifyPushSubscribeOptions, 'apiKey'>): Promise<NotifyPushResult> {
    return subscribeNotifyPush({
      apiKey: this.apiKey,
      endpoint: options.endpoint || `${this.baseUrl}/notify/push`,
      ...options,
    });
  }

  unsubscribePush(token: string, endpoint?: string): Promise<NotifyPushResult> {
    return unsubscribeNotifyPush({
      apiKey: this.apiKey,
      token,
      endpoint: endpoint || `${this.baseUrl}/notify/push`,
    });
  }

  message(options: Omit<NotifyMessageOptions, 'apiKey'>): Promise<NotifyMessageResult> {
    return sendNotifyMessage({
      apiKey: this.apiKey,
      endpoint: options.endpoint || `${this.baseUrl}/notify/message`,
      ...options,
    });
  }

  sendEmail(options: Omit<NotifyEmailClientOptions, 'apiKey'>): Promise<NotifyEmailClientResult> {
    return this.email(options);
  }

  sendPush(options: Omit<NotifyPushSendOptions, 'apiKey'>): Promise<NotifyPushResult> {
    return this.push(options);
  }

  sendMessage(options: Omit<NotifyMessageOptions, 'apiKey'>): Promise<NotifyMessageResult> {
    return this.message(options);
  }

  sendPing(options?: Omit<PingOptions, 'apiKey'>): Promise<DeviceTelemetry | null> {
    return this.ping(options);
  }
}

/**
 * Factory helper for instantiating a NotifyClient.
 */
export function createNotifyClient(config: NotifyClientConfig): NotifyClient {
  return new NotifyClient(config);
}
