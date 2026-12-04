"use client";

import React, { useEffect, useMemo, useRef } from 'react';
import type { NotifyFingerprintDoc } from '../firestore/subscriptions';
import type { NotifyChatMessage, NotifyChatHistoryProps } from './types';
import { resolveNotifyTheme } from './theme';

/**
 * Formats a timestamp value into a WhatsApp-style time string (e.g., '10:45 AM').
 */
export function formatWhatsAppTime(val: unknown): string {
  if (!val) return '';
  let ts: number;
  if (typeof val === 'number') {
    ts = val;
  } else if (typeof val === 'string') {
    ts = Date.parse(val);
    if (isNaN(ts)) return '';
  } else if (typeof val === 'object' && val !== null) {
    if ('toMillis' in val && typeof (val as { toMillis: () => number }).toMillis === 'function') {
      ts = (val as { toMillis: () => number }).toMillis();
    } else if ('seconds' in val && typeof (val as { seconds: number }).seconds === 'number') {
      ts = (val as { seconds: number }).seconds * 1000;
    } else {
      return '';
    }
  } else {
    return '';
  }

  const d = new Date(ts);
  return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

/**
 * Normalizes timestamps to epoch milliseconds.
 */
export function getNotifyMessageTimestampMs(val: unknown): number {
  if (!val) return 0;
  if (typeof val === 'number') return val;
  if (typeof val === 'string') {
    const p = Date.parse(val);
    return isNaN(p) ? 0 : p;
  }
  if (typeof val === 'object' && val !== null) {
    if ('toMillis' in val && typeof (val as { toMillis: () => number }).toMillis === 'function') {
      return (val as { toMillis: () => number }).toMillis();
    }
    if ('seconds' in val && typeof (val as { seconds: number }).seconds === 'number') {
      return (val as { seconds: number }).seconds * 1000;
    }
  }
  return 0;
}

/**
 * Robustly deduplicates chat messages by ID or by matching sender + trimmed content within a 5-second window.
 */
export function deduplicateNotifyMessages(messages: NotifyChatMessage[]): NotifyChatMessage[] {
  const uniqueList: NotifyChatMessage[] = [];

  for (const m of messages) {
    if (!m || typeof m !== 'object') continue;
    const text = String(m.message || m.body || '').trim();
    if (!text) continue;
    const id = m.id ? String(m.id).trim() : '';
    const sender = String(m.sender || 'operator').toLowerCase().trim();
    const ts = getNotifyMessageTimestampMs(m.timestamp ?? m.createdAt);

    const isDuplicate = uniqueList.some((existing) => {
      if (id && existing.id && existing.id === id) return true;
      const existingText = String(existing.message || existing.body || '').trim();
      const existingSender = String(existing.sender || 'operator').toLowerCase().trim();
      if (existingText !== text || existingSender !== sender) return false;

      const existingTs = getNotifyMessageTimestampMs(existing.timestamp ?? existing.createdAt);
      if (ts === 0 || existingTs === 0) return true;
      return Math.abs(ts - existingTs) <= 5000;
    });

    if (!isDuplicate) {
      uniqueList.push(m);
    }
  }

  return uniqueList;
}

/**
 * Normalizes messages from an array of messages or from a device document.
 */
export function extractNotifyMessages(
  messagesProp?: NotifyChatMessage[],
  device?: NotifyFingerprintDoc | null
): NotifyChatMessage[] {
  if (Array.isArray(messagesProp)) {
    return deduplicateNotifyMessages(messagesProp);
  }

  const docMsgs =
    (device?.messages as Array<Record<string, unknown>> | undefined) ||
    ((device?.metadata as Record<string, unknown> | undefined)?.messages as Array<Record<string, unknown>> | undefined);

  if (Array.isArray(docMsgs)) {
    const list: NotifyChatMessage[] = [];
    for (const m of docMsgs) {
      if (m && typeof m === 'object') {
        const text = String(m.message || m.body || '');
        if (text) {
          list.push({
            id: String(m.id || `msg_${Math.random().toString(36).slice(2, 7)}`),
            sender: String(m.sender || 'operator'),
            title: m.title ? String(m.title) : undefined,
            message: text,
            timestamp: (m.timestamp as number | string) || (m.createdAt as number | string) || undefined,
            url: m.url ? String(m.url) : undefined,
          });
        }
      }
    }
    return deduplicateNotifyMessages(list);
  }

  return [];
}

/**
 * Shared WhatsApp-style Chat History component.
 * Displays messages exchanged between an operator and client in chronological order.
 * Used identically on the client toast/messenger and in the operator fingerprint view.
 */
export function NotifyChatHistory({
  messages: messagesProp,
  device,
  maxHeight = '220px',
  className,
  style,
  testId = 'notify-toast-chat-messages',
  showDoubleCheck = true,
  autoScroll = true,
  showPageUrl = false,
  theme,
  colors,
  primaryColor,
}: NotifyChatHistoryProps): React.JSX.Element {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const prevCountRef = useRef<number>(0);
  const isFirstRenderRef = useRef<boolean>(true);

  const resolvedTheme = resolveNotifyTheme(theme, colors, primaryColor);
  const isDark = resolvedTheme.mode === 'dark';

  const rawList = useMemo(() => {
    return extractNotifyMessages(messagesProp, device);
  }, [messagesProp, device]);

  const messages = useMemo(() => {
    const list = deduplicateNotifyMessages(rawList);
    list.sort((a, b) => {
      return getNotifyMessageTimestampMs(a.timestamp ?? a.createdAt) - getNotifyMessageTimestampMs(b.timestamp ?? b.createdAt);
    });
    return list;
  }, [rawList]);

  useEffect(() => {
    if (!autoScroll || !containerRef.current) {
      prevCountRef.current = messages.length;
      isFirstRenderRef.current = false;
      return;
    }

    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      prevCountRef.current = messages.length;
      if (messages.length > 0) {
        containerRef.current.scrollTop = containerRef.current.scrollHeight;
      }
      return;
    }

    if (messages.length > prevCountRef.current) {
      if (typeof containerRef.current.scrollTo === 'function') {
        containerRef.current.scrollTo({
          top: containerRef.current.scrollHeight,
          behavior: 'smooth',
        });
      } else {
        containerRef.current.scrollTop = containerRef.current.scrollHeight;
      }
    }
    prevCountRef.current = messages.length;
  }, [messages.length, autoScroll]);

  return (
    <div
      ref={containerRef}
      data-testid={testId}
      className={className}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        maxHeight: typeof maxHeight === 'number' ? `${maxHeight}px` : maxHeight,
        overflowY: 'auto',
        padding: '4px 2px',
        marginBottom: '10px',
        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
        ...style,
      }}
    >
      {messages.map((msg, idx) => {
        const isUserReply =
          msg.sender === 'client' ||
          msg.sender === 'user' ||
          msg.sender === 'customer';
        const timeStr = formatWhatsAppTime(msg.timestamp ?? msg.createdAt);
        const text = msg.message || msg.body || '';

        return (
          <div
            key={msg.id || idx}
            data-testid={`notify-toast-message-${idx}`}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignSelf: isUserReply ? 'flex-end' : 'flex-start',
              maxWidth: '85%',
              backgroundColor: isUserReply
                ? resolvedTheme.colors.bubbleUserBackground
                : resolvedTheme.colors.bubbleOperatorBackground,
              color: isUserReply
                ? resolvedTheme.colors.bubbleUserText
                : resolvedTheme.colors.bubbleOperatorText,
              borderRadius: isUserReply
                ? '14px 14px 2px 14px'
                : '14px 14px 14px 2px',
              padding: '7px 11px',
              border: isUserReply
                ? `1px solid ${resolvedTheme.colors.bubbleUserBorder}`
                : `1px solid ${resolvedTheme.colors.bubbleOperatorBorder}`,
              boxShadow: isDark
                ? '0 2px 6px rgba(0,0,0,0.3)'
                : '0 2px 6px rgba(0,0,0,0.06)',
              fontSize: '12px',
              lineHeight: '1.4',
            }}
          >
            {msg.title && (
              <div
                data-testid="notify-toast-message-title"
                style={{
                  color: isUserReply
                    ? resolvedTheme.colors.bubbleUserTitle
                    : resolvedTheme.colors.bubbleOperatorTitle,
                  fontWeight: 700,
                  fontSize: '10px',
                  marginBottom: '2px',
                  textTransform: 'uppercase',
                }}
              >
                {msg.title}
              </div>
            )}
            <div style={{ wordBreak: 'break-word', whiteSpace: 'pre-wrap' }}>
              {text}
            </div>
            {showPageUrl && msg.url && (
              <div
                style={{
                  fontSize: '9px',
                  color: isUserReply
                    ? (isDark ? 'rgba(255,255,255,0.75)' : 'rgba(15,23,42,0.65)')
                    : resolvedTheme.colors.textMuted,
                  marginTop: '2px',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                Page: <span style={{ color: isUserReply ? (isDark ? '#a7f3d0' : '#047857') : resolvedTheme.colors.primary }}>{msg.url}</span>
              </div>
            )}
            <div
              style={{
                alignSelf: 'flex-end',
                fontSize: '9px',
                color: isUserReply
                  ? (isDark ? 'rgba(255,255,255,0.7)' : 'rgba(15,23,42,0.6)')
                  : resolvedTheme.colors.textMuted,
                marginTop: '2px',
                display: 'flex',
                alignItems: 'center',
                gap: '3px',
              }}
            >
              {timeStr && <span>{timeStr}</span>}
              {isUserReply && showDoubleCheck && (
                <span
                  title="Delivered"
                  style={{ color: resolvedTheme.colors.primary, fontSize: '10px', fontWeight: 'bold' }}
                >
                  ✓✓
                </span>
              )}
            </div>
          </div>
        );
      })}
      <div ref={messagesEndRef} />
    </div>
  );
}

export const FingerprintChatHistory = NotifyChatHistory;
export const NotifyChatMessages = NotifyChatHistory;
