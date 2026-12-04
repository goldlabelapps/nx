import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { NotifyPushBanner, NotifyPush } from '../dist/index.js';

test('NotifyPushBanner is visible when push is not enabled and is NOT dismissable by default', () => {
  const mockHook = () => ({
    isSupported: true,
    permission: 'default',
    isSubscribed: false,
    token: null,
    isLoading: false,
    error: null,
    deviceType: 'desktop',
    subscribe: async () => true,
    unsubscribe: async () => true,
    reset: async () => true,
    sendTestNotification: async () => ({ success: true, message: 'ok' }),
  });

  const html = renderToStaticMarkup(
    React.createElement(NotifyPushBanner, {
      usePushHook: mockHook,
      mounted: true,
    })
  );

  // Banner should render enable prompt
  assert.match(html, /Push Notifications/);
  assert.match(html, />Enable</);

  // Banner should NOT have a dismiss button by default
  assert.doesNotMatch(html, /aria-label="Dismiss banner"/);
  assert.doesNotMatch(html, />✕</);
});

test('NotifyPushBanner renders dismiss button when dismissible is explicitly true', () => {
  const mockHook = () => ({
    isSupported: true,
    permission: 'default',
    isSubscribed: false,
    token: null,
    isLoading: false,
    error: null,
    deviceType: 'desktop',
    subscribe: async () => true,
    unsubscribe: async () => true,
    reset: async () => true,
    sendTestNotification: async () => ({ success: true, message: 'ok' }),
  });

  const html = renderToStaticMarkup(
    React.createElement(NotifyPushBanner, {
      usePushHook: mockHook,
      dismissible: true,
      mounted: true,
    })
  );

  assert.match(html, /aria-label="Dismiss banner"/);
  assert.match(html, />✕</);
});

test('NotifyPushBanner does not render when push is already enabled', () => {
  const mockHook = () => ({
    isSupported: true,
    permission: 'granted',
    isSubscribed: true,
    token: 'fcm_123',
    isLoading: false,
    error: null,
    deviceType: 'desktop',
    subscribe: async () => true,
    unsubscribe: async () => true,
    reset: async () => true,
    sendTestNotification: async () => ({ success: true, message: 'ok' }),
  });

  const html = renderToStaticMarkup(
    React.createElement(NotifyPushBanner, {
      usePushHook: mockHook,
      mounted: true,
    })
  );

  assert.equal(html, '');
});

test('NotifyPush banner is NOT dismissable by default', () => {
  const mockHook = () => ({
    isSupported: true,
    permission: 'default',
    isSubscribed: false,
    token: null,
    isLoading: false,
    error: null,
    deviceType: 'desktop',
    subscribe: async () => true,
    unsubscribe: async () => true,
    reset: async () => true,
    sendTestNotification: async () => ({ success: true, message: 'ok' }),
  });

  const html = renderToStaticMarkup(
    React.createElement(NotifyPush, {
      appName: 'NX° Test',
      usePushHook: mockHook,
      showManageControl: false,
      mounted: true,
    })
  );

  assert.match(html, /Enable push notifications/);
  assert.doesNotMatch(html, /aria-label="Dismiss banner"/);
});
