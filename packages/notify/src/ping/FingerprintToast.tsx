"use client";

import React, { useState, useSyncExternalStore } from 'react';
import type { Firestore } from 'firebase/firestore';
import {
  useNotifyCurrentDevice,
  type UseNotifyCurrentDeviceOptions,
} from '../firestore/react';
import type { NotifyFingerprintDoc } from '../firestore/subscriptions';
import type { NotifyThemeColors, NotifyThemeMode } from './types';
import { resolveNotifyTheme } from './theme';

const emptySubscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export interface FingerprintToastProps {
  /**
   * Optional direct name override.
   */
  name?: string | null;

  /**
   * Optional direct avatar source override (URL, data URI, or emoji).
   */
  avatar?: string | null;

  /**
   * Optional alias for avatar override.
   */
  avatarUrl?: string | null;

  /**
   * Optional preloaded device document.
   */
  device?: NotifyFingerprintDoc | null;

  /**
   * Optional deviceId to subscribe to. Defaults to current visitor's device.
   */
  deviceId?: string;

  /**
   * Optional Firestore instance override.
   */
  db?: Firestore;

  /**
   * Optional collection name override (defaults to 'fingerprints').
   */
  collectionName?: 'fingerprints' | 'devices' | string;

  /**
   * Optional hook override (used for testing or dependency injection).
   */
  useDeviceHook?: (options?: UseNotifyCurrentDeviceOptions) => {
    device: NotifyFingerprintDoc | null;
    loading?: boolean;
    error?: Error | null;
  };

  /**
   * Toast position on the screen. Defaults to 'bottom-right'.
   */
  position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';

  /**
   * Custom CSS class name for styling.
   */
  className?: string;

  /**
   * Custom style overrides.
   */
  style?: React.CSSProperties;

  /**
   * Optional mounted override (useful for testing or custom SSR hydration).
   */
  mounted?: boolean;

  /**
   * Optional data-testid attribute for testing.
   */
  testId?: string;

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

const POSITION_STYLES: Record<string, React.CSSProperties> = {
  'bottom-right': { bottom: '20px', right: '20px' },
  'bottom-left': { bottom: '20px', left: '20px' },
  'top-right': { top: '20px', right: '20px' },
  'top-left': { top: '20px', left: '20px' },
};

/**
 * Resolves the avatar string from props or fingerprint document.
 */
export function resolveAvatarValue(
  props: { avatar?: string | null; avatarUrl?: string | null } = {},
  doc: NotifyFingerprintDoc | null = null
): string | null {
  const direct = props.avatar ?? props.avatarUrl;
  let raw: string | null = null;
  if (typeof direct === 'string' && direct.trim()) {
    raw = direct.trim();
  } else if (typeof doc?.avatarUrl === 'string' && doc.avatarUrl.trim()) {
    raw = doc.avatarUrl.trim();
  } else if (typeof doc?.avatar === 'string' && doc.avatar.trim()) {
    raw = doc.avatar.trim();
  } else {
    const meta = doc?.metadata as Record<string, unknown> | undefined;
    if (typeof meta?.avatarUrl === 'string' && meta.avatarUrl.trim()) {
      raw = meta.avatarUrl.trim();
    } else if (typeof meta?.avatar === 'string' && meta.avatar.trim()) {
      raw = meta.avatar.trim();
    }
  }

  if (!raw) {
    return null;
  }

  if (
    isEmojiAvatar(raw) ||
    raw.startsWith('http://') ||
    raw.startsWith('https://') ||
    raw.startsWith('data:') ||
    raw.startsWith('blob:')
  ) {
    return raw;
  }

  if (raw.startsWith('//')) {
    return `https:${raw}`;
  }

  const path = raw.startsWith('/') ? raw : `/${raw}`;
  return `https://private.goldlabel.pro${path}`;
}

/**
 * Resolves the display name from props or fingerprint document.
 */
export function resolveNameValue(
  nameProp?: string | null,
  doc: NotifyFingerprintDoc | null = null
): string | null {
  if (typeof nameProp === 'string' && nameProp.trim()) {
    return nameProp.trim();
  }
  if (typeof doc?.name === 'string' && doc.name.trim()) {
    return doc.name.trim();
  }
  return null;
}

/**
 * Returns true if the avatar string represents an emoji rather than an image URL.
 */
export function isEmojiAvatar(avatar: string | null | undefined): boolean {
  return Boolean(
    avatar &&
    avatar.length <= 4 &&
    !avatar.includes('/') &&
    !avatar.includes('.')
  );
}

/**
 * Small UI component always present as a non-dismissible toast alert.
 * ONLY displays if a name exists for this fingerprint.
 * Displays the name, and the avatar if present. Nothing else.
 */
export function FingerprintToast({
  name,
  avatar,
  avatarUrl,
  device,
  deviceId,
  db,
  collectionName,
  useDeviceHook = useNotifyCurrentDevice,
  position = 'bottom-right',
  className,
  style,
  mounted: mountedProp,
  testId = 'notify-fingerprint-toast',
  theme,
  colors,
  primaryColor,
}: FingerprintToastProps = {}): React.JSX.Element | null {
  const clientMounted = useSyncExternalStore(emptySubscribe, getClientSnapshot, getServerSnapshot);
  const isMounted = mountedProp !== undefined ? mountedProp : clientMounted;
  const [imageError, setImageError] = useState<boolean>(false);

  const resolvedTheme = resolveNotifyTheme(theme, colors, primaryColor);
  const isDark = resolvedTheme.mode === 'dark';

  const hookResult = useDeviceHook({
    db,
    deviceId,
    collectionName,
    disabled: !isMounted || Boolean(device || name),
  });

  if (!isMounted) {
    return null;
  }

  const activeDoc = device ?? hookResult?.device ?? null;
  const resolvedName = resolveNameValue(name, activeDoc);

  // We ONLY show this if there is a name for this fingerprint.
  if (!resolvedName) {
    return null;
  }

  const resolvedAvatar = resolveAvatarValue({ avatar, avatarUrl }, activeDoc);
  const showAvatar = Boolean(resolvedAvatar && !imageError);
  const isEmoji = showAvatar && isEmojiAvatar(resolvedAvatar);

  const posStyle = POSITION_STYLES[position] || POSITION_STYLES['bottom-right'];

  return (
    <aside
      role="status"
      aria-live="polite"
      data-testid={testId}
      className={className}
      style={{
        position: 'fixed',
        ...posStyle,
        zIndex: 9999,
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        padding: showAvatar ? '4px 12px 4px 4px' : '8px 14px',
        borderRadius: '9999px',
        backgroundColor: resolvedTheme.colors.background,
        color: resolvedTheme.colors.text,
        border: `1px solid ${resolvedTheme.colors.border}`,
        boxShadow: isDark
          ? '0 10px 25px -5px rgba(0, 0, 0, 0.5), 0 0 15px rgba(12, 243, 218, 0.1)'
          : '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 0 15px rgba(0, 0, 0, 0.04)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        fontSize: '13px',
        fontWeight: 600,
        lineHeight: 1.2,
        pointerEvents: 'auto',
        userSelect: 'none',
        maxWidth: 'calc(100vw - 32px)',
        ...style,
      }}
    >
      {showAvatar && resolvedAvatar && (
        isEmoji ? (
          <span
            aria-hidden="true"
            data-testid="fingerprint-toast-avatar-emoji"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '28px',
              height: '28px',
              borderRadius: '9999px',
              fontSize: '16px',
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
            data-testid="fingerprint-toast-avatar-img"
            onError={() => setImageError(true)}
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '9999px',
              objectFit: 'cover',
              flexShrink: 0,
              border: `1px solid ${resolvedTheme.colors.border}`,
              display: 'block',
            }}
          />
        )
      )}
      <span
        data-testid="fingerprint-toast-name"
        style={{
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          maxWidth: '220px',
        }}
      >
        {resolvedName}
      </span>
    </aside>
  );
}

/**
 * Alias for FingerprintToast.
 */
export const NotifyFingerprintToast = FingerprintToast;
