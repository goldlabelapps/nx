import type { Firestore } from 'firebase/firestore';
import type { NotifyFingerprintDoc } from '../firestore/subscriptions';

export interface PingMetadata {
  userId?: string;
  appVersion?: string;
  environment?: string;
  app?: string;
  appName?: string;
  title?: string;
  pageTitle?: string;
  path?: string;
  referrer?: string;
  featuredImage?: string;
  image?: string;
  favicon?: string;
  isSessionStart?: boolean;
  [key: string]: unknown;
}

export interface BotSignals {
  /**
   * True if navigator.webdriver is active (e.g. automated crawler / headless browser).
   */
  webdriver: boolean;

  /**
   * True if WebGL renderer is a software rasterizer (e.g. SwiftShader, LLVMpipe).
   */
  isSoftwareRenderer: boolean;

  /**
   * True if a human user interaction event occurred prior to collecting telemetry.
   */
  hasInteracted: boolean;

  /**
   * Document visibility state when telemetry was captured ('visible' | 'hidden' | 'prerender').
   */
  visibilityState?: string;
}

export interface UAParserBrowser {
  name?: string;
  version?: string;
  major?: string;
  type?: string;
}

export interface UAParserDevice {
  vendor?: string;
  model?: string;
  type?: string;
}

export interface UAParserOS {
  name?: string;
  version?: string;
}

export interface UAParserCPU {
  architecture?: string;
}

export interface UAParserEngine {
  name?: string;
  version?: string;
}

export interface FingerprintConfidence {
  score: number;
  comment?: string;
}

export interface FingerprintData {
  visitorId: string;
  confidence?: FingerprintConfidence;
  visitorFound?: boolean;
}

export interface DeviceTelemetry {
  apiKey?: string;
  deviceId: string;
  fingerprint: string;
  visitorId?: string;
  fingerprintjs?: FingerprintData;
  screen: {
    width: number;
    height: number;
    colorDepth: number;
    pixelRatio: number;
    orientation?: string;
  };
  hardware: {
    cores?: number;
    memory?: number;
    maxTouchPoints: number;
  };
  locale: {
    language: string;
    languages: readonly string[];
    timezone: string;
  };
  browser: {
    name?: string;
    version?: string;
    major?: string;
    type?: string;
    userAgent: string;
    platform: string;
    vendor?: string;
    cookiesEnabled: boolean;
    webdriver?: boolean;
  };
  os?: UAParserOS;
  device?: UAParserDevice;
  cpu?: UAParserCPU;
  engine?: UAParserEngine;
  gpu?: {
    vendor?: string;
    renderer?: string;
    isSoftwareRenderer?: boolean;
  };
  botSignals: BotSignals;
  metadata?: PingMetadata;
  page?: PageMetadata;
  isSessionStart?: boolean;
  clientTimestamp: string;
}

export interface PageMetadata {
  title?: string;
  description?: string;
  keywords?: string;
  canonical?: string;
  url?: string;
  path?: string;
  search?: string;
  referrer?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  ogType?: string;
  featuredImage?: string;
  image?: string;
  favicon?: string;
  [key: string]: unknown;
}

export interface PingResult {
  success: boolean;
  deviceId: string;
  isNew?: boolean;
  isRevisit?: boolean;
  pushSent?: boolean;
  collection?: 'fingerprints' | 'searchengines' | string;
  isSearchEngine?: boolean;
  app?: string;
  message?: string;
  [key: string]: unknown;
}

export interface PingOptions {
  /**
   * Public API key for authorization (e.g. pk_live_nx_...)
   */
  apiKey: string;

  /**
   * Optional destination ingestion endpoint URL.
   * Defaults to "https://private.goldlabel.pro/api/notify/ping"
   */
  endpoint?: string;

  /**
   * Custom application or session metadata to attach to the ping
   */
  metadata?: PingMetadata;

  /**
   * If true, skips session deduplication and forces a ping. Default: false.
   */
  force?: boolean;

  /**
   * If true, defers sending telemetry until the first user interaction.
   * Default: false.
   */
  waitForInteraction?: boolean;

  /**
   * Optional periodic ping interval in milliseconds. Defaults to 5000 (5 seconds) in `<Ping />`.
   */
  intervalMs?: number;

  /**
   * Callback invoked on successful ping dispatch
   */
  onSuccess?: (telemetry: DeviceTelemetry, result?: PingResult) => void;

  /**
   * Callback invoked if ping fails
   */
  onError?: (error: Error) => void;
}

export interface PingProps extends PingOptions {
  /**
   * Optional boolean to disable pinging (e.g., in development or when user opts out)
   */
  disabled?: boolean;

  /**
   * When true (default: true), subscribes in real time to `fingerprints/{deviceId}` in Firestore
   * so this individual client reacts immediately when an operator saves a change to its fingerprint doc in `private`.
   */
  subscribeToEvents?: boolean;

  /**
   * When true (default: true), renders a non-intrusive toast in the client when an operator saves a change
   * to this client's fingerprint document in `private`.
   */
  showEventToast?: boolean;

  /**
   * When true (default: true), displays a toast alert when the client's fingerprint is first created.
   */
  showCreationToast?: boolean;

  /**
   * Custom message to show in the creation toast alert.
   * Defaults to 'Fingerprint noted'.
   */
  creationToastMessage?: string;

  /**
   * When true (default: false), renders a persistent, non-dismissible toast alert showing the fingerprint's name (and avatar, if present).
   * ONLY displays if a name is set for this fingerprint.
   */
  showFingerprintToast?: boolean;

  /**
   * When true (default: false), starts the messenger in minimized (FAB) mode.
   */
  initialMinimized?: boolean;

  /**
   * Callback invoked whenever this client's Firestore fingerprint document is updated.
   */
  onDeviceChange?: (device: Record<string, unknown> | null) => void;

  /**
   * Callback invoked when an operator in `private` saves a change to this client's fingerprint document.
   */
  onFingerprintEvent?: (event: {
    deviceId: string;
    changedFields: string[];
    summary: string;
    previous: Record<string, unknown>;
    current: Record<string, unknown>;
    timestamp: number;
  }) => void;

  /**
   * Callback invoked when the fingerprint is successfully created for the first time.
   */
  onFingerprintCreated?: (result: PingResult, telemetry: DeviceTelemetry) => void;

  /**
   * Optional preloaded device document.
   */
  device?: NotifyFingerprintDoc | null;

  /**
   * Optional direct name override.
   */
  name?: string | null;

  /**
   * Optional direct avatar source override (URL, data URI, or emoji).
   */
  avatar?: string | null;

  /**
   * Optional initial toast to display (useful for testing or manual triggers).
   */
  initialToast?: {
    title?: string;
    message: string;
    type?: 'creation' | 'event';
  } | null;

  /**
   * Optional callback invoked when the user sends a message reply from the toast popup.
   */
  onSendMessage?: (
    message: string,
    context?: {
      deviceId?: string;
      name?: string | null;
      avatar?: string | null;
    }
  ) => void | Promise<void>;

  /**
   * Optional custom Firestore instance.
   */
  db?: Firestore;

  /**
   * Optional Firestore collection name (defaults to 'fingerprints').
   */
  collectionName?: string;

  /**
   * When true (default: true), automatically detects `?p=` or `?pid=` query parameters,
   * verifies human dwell/interaction, records prospect landing visits, and registers contact click interception.
   */
  trackProspects?: boolean;

  /**
   * Optional custom prospect tracking endpoint.
   * Defaults to DEFAULT_PROSPECT_TRACK_ENDPOINT (https://private.goldlabel.pro/api/prospects/track/click)
   * or derived from options.endpoint.
   */
  prospectEndpoint?: string;

  /**
   * Visual theme mode: 'dark' (default) or 'light'.
   */
  theme?: NotifyThemeMode;

  /**
   * Custom theme color palette overrides.
   */
  colors?: Partial<NotifyThemeColors>;

  /**
   * Optional shorthand for primary / accent brand color.
   */
  primaryColor?: string;
}

export interface NotifyChatMessage {
  id?: string;
  sender?: 'operator' | 'user' | 'client' | 'admin' | 'system' | string;
  title?: string;
  message?: string;
  body?: string;
  timestamp?: unknown;
  createdAt?: unknown;
  url?: string;
}

export interface NotifyChatHistoryProps {
  /**
   * List of chat messages to render. If omitted, extracted from `device`.
   */
  messages?: NotifyChatMessage[];

  /**
   * Optional device or fingerprint document containing messages.
   */
  device?: NotifyFingerprintDoc | null;

  /**
   * Max height of the scrollable container. Defaults to '220px'.
   */
  maxHeight?: string | number;

  /**
   * CSS class name for styling container.
   */
  className?: string;

  /**
   * Custom style overrides for container.
   */
  style?: React.CSSProperties;

  /**
   * Test ID for container element. Defaults to 'notify-toast-chat-messages'.
   */
  testId?: string;

  /**
   * Whether to display delivered double checks (✓✓) on user replies. Defaults to true.
   */
  showDoubleCheck?: boolean;

  /**
   * Whether to automatically scroll to the bottom when new messages arrive. Defaults to true.
   */
  autoScroll?: boolean;

  /**
   * Whether to display the originating page URL on chat bubbles. Defaults to false.
   */
  showPageUrl?: boolean;

  /**
   * Visual theme mode: 'dark' (default) or 'light'.
   */
  theme?: NotifyThemeMode;

  /**
   * Custom theme color palette overrides.
   */
  colors?: Partial<NotifyThemeColors>;

  /**
   * Optional shorthand for primary / accent brand color.
   */
  primaryColor?: string;
}

export type NotifyThemeMode = 'light' | 'dark';

export interface NotifyThemeColors {
  /**
   * Primary brand / accent color (used for buttons, highlights, badges, send button).
   */
  primary?: string;

  /**
   * Primary text / icon color for elements placed on the primary background.
   */
  primaryContrast?: string;

  /**
   * Main container / toast / card background.
   */
  background?: string;

  /**
   * Foreground text color.
   */
  text?: string;

  /**
   * Secondary / muted text color (e.g. timestamps, info).
   */
  textMuted?: string;

  /**
   * Border color for containers and dividers.
   */
  border?: string;

  /**
   * Box shadow for containers and floating buttons.
   */
  shadow?: string;

  /**
   * Input background color.
   */
  inputBackground?: string;

  /**
   * Input text color.
   */
  inputText?: string;

  /**
   * Input border color.
   */
  inputBorder?: string;

  /**
   * Background of the operator / incoming message bubble.
   */
  bubbleOperatorBackground?: string;

  /**
   * Text color of operator / incoming message bubble.
   */
  bubbleOperatorText?: string;

  /**
   * Border of operator / incoming message bubble.
   */
  bubbleOperatorBorder?: string;

  /**
   * Title color in operator message bubble.
   */
  bubbleOperatorTitle?: string;

  /**
   * Background of the user / client reply bubble.
   */
  bubbleUserBackground?: string;

  /**
   * Text color of user / client reply bubble.
   */
  bubbleUserText?: string;

  /**
   * Border of user / client reply bubble.
   */
  bubbleUserBorder?: string;

  /**
   * Title color in user message bubble.
   */
  bubbleUserTitle?: string;
}

export interface ResolvedNotifyTheme {
  mode: NotifyThemeMode;
  colors: Required<NotifyThemeColors>;
}


