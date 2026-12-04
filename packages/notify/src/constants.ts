export const DEFAULT_NOTIFY_API_BASE_URL = process.env.NEXT_PUBLIC_NOTIFY_API_BASE_URL || "/api";
export const LOCAL_DEV_NOTIFY_API_BASE_URL = "http://localhost:4000/api";
export const DEFAULT_PING_ENDPOINT = `${DEFAULT_NOTIFY_API_BASE_URL}/notify/ping`;
export const LOCAL_DEV_PING_ENDPOINT = `${LOCAL_DEV_NOTIFY_API_BASE_URL}/notify/ping`;
export const DEFAULT_PING_INTERVAL_MS = 5000;
export const DEFAULT_EMAIL_ENDPOINT = `${DEFAULT_NOTIFY_API_BASE_URL}/notify/email`;
export const DEFAULT_PUSH_ENDPOINT = `${DEFAULT_NOTIFY_API_BASE_URL}/notify/push`;
export const DEFAULT_MESSAGE_ENDPOINT = `${DEFAULT_NOTIFY_API_BASE_URL}/notify/message`;
export const DEFAULT_PROSPECT_TRACK_ENDPOINT = `${DEFAULT_NOTIFY_API_BASE_URL}/prospects/track/click`;
export const LOCAL_DEV_PROSPECT_TRACK_ENDPOINT = `${LOCAL_DEV_NOTIFY_API_BASE_URL}/prospects/track/click`;

export const NOTIFY_PUSH_CLIENT_TOKEN_KEY = "notify_push_client_token";
export const NOTIFY_PUSH_CLIENT_SUBSCRIBED_KEY = "notify_push_client_subscribed";
export const NOTIFY_PUSH_CLIENT_ID_KEY = "notify_push_client_id";
export const LEGACY_PUSH_STORAGE_KEYS = ["fcm_push_token", "fcm_push_subscribed"] as const;

export const DEFAULT_FIREBASE_WEB_CONFIG = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "",
} as const;
