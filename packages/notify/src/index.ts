/** Channels supported by the notification contract. */
export type NotificationChannel =
	| "email"
	| "whatsapp"
	| "slack"
	| "pwa-push"
	| "firebase"
	| "sms"
	| "in-app"
	| "webhook";

export type NotificationRecipient = string | string[];

export interface NotificationRequest<TData = unknown> {
	channel: NotificationChannel;
	to: NotificationRecipient;
	subject?: string;
	body?: string;
	template?: string;
	data?: TData;
	metadata?: Record<string, string>;
}

export interface NotificationResult {
	channel: NotificationChannel;
	acceptedAt: string;
	providerMessageId?: string;
}

export interface NotificationProvider {
	readonly channel: NotificationChannel;
	send<TData>(request: NotificationRequest<TData>): Promise<NotificationResult>;
}

export class NotificationProviderError extends Error {
	readonly channel: NotificationChannel;

	constructor(channel: NotificationChannel, message: string) {
		super(message);
		this.name = "NotificationProviderError";
		this.channel = channel;
	}
}

/** Routes notification requests to the provider registered for each channel. */
export class NotificationDispatcher {
	private readonly providers = new Map<NotificationChannel, NotificationProvider>();

	constructor(providers: Iterable<NotificationProvider> = []) {
		for (const provider of providers) {
			this.register(provider);
		}
	}

	register(provider: NotificationProvider): this {
		this.providers.set(provider.channel, provider);
		return this;
	}

	send<TData>(request: NotificationRequest<TData>): Promise<NotificationResult> {
		const provider = this.providers.get(request.channel);

		if (!provider) {
			throw new NotificationProviderError(
				request.channel,
				`No notification provider registered for ${request.channel}.`,
			);
		}

		return provider.send(request);
	}
}

// Constants
export * from './constants';

// Ping & Fingerprinting exports
export {
	Ping,
	NotifyFingerprintClient,
	usePing,
	NotifyChatHistory,
	FingerprintChatHistory,
	NotifyChatMessages,
	formatWhatsAppTime,
	extractNotifyMessages,
	deduplicateNotifyMessages,
	getNotifyMessageTimestampMs,
	resolveNotifyTheme,
	DEFAULT_DARK_THEME_COLORS,
	DEFAULT_LIGHT_THEME_COLORS,
} from './ping/react';
export {
	FingerprintToast,
	NotifyFingerprintToast,
	resolveAvatarValue,
	resolveNameValue,
	isEmojiAvatar,
} from './ping/FingerprintToast';
export type { FingerprintToastProps } from './ping/FingerprintToast';
export { sendPing, initPing, resolvePingEndpoint } from './ping/client';
export {
	collectDeviceTelemetry,
	generateDeviceFingerprint,
	getPersistentDeviceId,
	getUserInteracted,
	isSoftwareGpu,
	getFingerprintData,
	parseUserAgent,
	collectPageMetadata,
} from './ping/fingerprint';
export type {
	PingOptions,
	PingProps,
	PingResult,
	DeviceTelemetry,
	PingMetadata,
	PageMetadata,
	BotSignals,
	UAParserBrowser,
	UAParserOS,
	UAParserDevice,
	UAParserCPU,
	UAParserEngine,
	FingerprintConfidence,
	FingerprintData,
	NotifyChatMessage,
	NotifyChatHistoryProps,
	NotifyThemeMode,
	NotifyThemeColors,
	ResolvedNotifyTheme,
} from './ping/types';

// Unified POST API Client exports (https://private.goldlabel.pro/api/notify/*)
export {
	NotifyClient,
	createNotifyClient,
	sendNotifyEmail,
	sendNotifyPush,
	subscribeNotifyPush,
	unsubscribeNotifyPush,
	sendNotifyMessage,
} from './client/notifyClient';
export type {
	NotifyClientConfig,
	NotifyEmailClientOptions,
	NotifyEmailClientResult,
	NotifyPushSendOptions,
	NotifyPushSubscribeOptions,
	NotifyPushResult,
	NotifyMessageOptions,
	NotifyMessageResult,
} from './client/notifyClient';

// Client-side Real-time Firestore Subscriptions & React Hooks
export {
	getOrInitNotifyFirebaseApp,
	getOrInitNotifyFirestore,
	getDocTimestampMs,
	isFingerprintLive,
	detectFingerprintEvent,
	subscribeToFingerprints,
	subscribeToFingerprintDoc,
	subscribeToNotifications,
	markNotificationRead,
} from './firestore/subscriptions';
export type {
	NotifyClientEventPayload,
	NotifyFingerprintDoc,
	NotifyFingerprintEvent,
	NotifyMessageDoc,
	SubscribeFingerprintsOptions,
	SubscribeFingerprintDocOptions,
	SubscribeNotificationsOptions,
} from './firestore/subscriptions';
export {
	useNotifyFingerprints,
	useNotifyCurrentDevice,
	useNotifyMessages,
	NotifyRealtimeListener,
	GodModeDashboard,
} from './firestore/react';
export type {
	UseNotifyFingerprintsOptions,
	UseNotifyCurrentDeviceOptions,
	UseNotifyMessagesOptions,
	NotifyRealtimeListenerProps,
	GodModeDashboardProps,
} from './firestore/react';

// Web Push Client Hooks, Components & Utilities
export {
	useNotifyPush,
	usePushNotifications,
	sanitizeAndValidateVapidKey,
	getNotifyFirebaseMessaging,
	getOrCreatePushClientId,
	notifyPushStateChange,
} from './push/useNotifyPush';
export type {
	UseNotifyPushOptions,
	UseNotifyPushResult,
	NotifyPushClientState,
	PushNotificationState,
	PushClientDeviceType,
} from './push/useNotifyPush';
export { NotifyPushBanner, PushNotificationBanner } from './push/NotifyPushBanner';
export type { NotifyPushBannerProps } from './push/NotifyPushBanner';
export { NotifyPush } from './push/NotifyPush';
export type { NotifyPushProps } from './push/NotifyPush';

// Email exports
export * from './email/types';
export * from './email/errors';
export * from './email/templates/basicEmailTemplate';
export * from './email/templates/shareEmailTemplate';
export * from './email/templates/newUserEmailTemplate';
export * from './email/templates/defaultLightEmailTemplate';
export * from './email/templates/promoShareEmailTemplate';
export * from './email/sendTemplatedEmail';
export * from './email/providers/ResendEmailProvider';

// Prospects Tracking & Personalized Sales Experience exports
export * from './prospects/index';


