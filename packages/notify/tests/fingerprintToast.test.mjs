import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  FingerprintToast,
  NotifyFingerprintToast,
  Ping,
  NotifyChatHistory,
  FingerprintChatHistory,
  deduplicateNotifyMessages,
  resolveNotifyTheme,
} from '../dist/index.js';

test('FingerprintToast is exported and aliased correctly', () => {
  assert.equal(typeof FingerprintToast, 'function');
  assert.equal(FingerprintToast, NotifyFingerprintToast);
});

test('FingerprintToast returns null when not mounted (SSR default)', () => {
  // During SSR without mounted: true, it returns null
  const html = renderToStaticMarkup(React.createElement(FingerprintToast, { name: 'Alice' }));
  assert.equal(html, '');
});

test('FingerprintToast ONLY shows if there is a name for this fingerprint', () => {
  // 1. No name at all
  const htmlNoName = renderToStaticMarkup(
    React.createElement(FingerprintToast, { mounted: true })
  );
  assert.equal(htmlNoName, '');

  // 2. Empty string name
  const htmlEmpty = renderToStaticMarkup(
    React.createElement(FingerprintToast, { mounted: true, name: '' })
  );
  assert.equal(htmlEmpty, '');

  // 3. Whitespace string name
  const htmlWhitespace = renderToStaticMarkup(
    React.createElement(FingerprintToast, { mounted: true, name: '   ' })
  );
  assert.equal(htmlWhitespace, '');

  // 4. Device doc with no name
  const htmlDeviceNoName = renderToStaticMarkup(
    React.createElement(FingerprintToast, {
      mounted: true,
      device: {
        id: 'dev_123',
        deviceId: 'dev_123',
        avatarUrl: 'https://example.com/avatar.png',
      },
    })
  );
  assert.equal(htmlDeviceNoName, '');
});

test('FingerprintToast shows the name and NO dismiss buttons or extra elements', () => {
  const html = renderToStaticMarkup(
    React.createElement(FingerprintToast, { mounted: true, name: 'Grace Hopper' })
  );

  // 1. Contains role="status" and the name
  assert.match(html, /role="status"/);
  assert.match(html, /Grace Hopper/);

  // 2. Can't be dismissed: No close button, no ✕
  assert.doesNotMatch(html, /<button/i);
  assert.doesNotMatch(html, /✕/);
  assert.doesNotMatch(html, /dismiss/i);
  assert.doesNotMatch(html, /close/i);

  // 3. Nothing else: No avatar element rendered when no avatar provided
  assert.doesNotMatch(html, /<img/i);
  assert.doesNotMatch(html, /fingerprint-toast-avatar/);
});

test('FingerprintToast shows avatar if an avatar is provided (image URL)', () => {
  const html = renderToStaticMarkup(
    React.createElement(FingerprintToast, {
      mounted: true,
      name: 'Ada Lovelace',
      avatarUrl: 'https://goldlabel.pro/images/ada.png',
    })
  );

  // Shows name
  assert.match(html, /Ada Lovelace/);

  // Shows avatar image
  assert.match(html, /<img/);
  assert.match(html, /src="https:\/\/goldlabel\.pro\/images\/ada\.png"/);
  assert.match(html, /data-testid="fingerprint-toast-avatar-img"/);

  // Still no buttons or dismiss elements
  assert.doesNotMatch(html, /<button/i);
});

test('FingerprintToast shows avatar if an avatar is an emoji', () => {
  const html = renderToStaticMarkup(
    React.createElement(FingerprintToast, {
      mounted: true,
      name: 'Margaret Hamilton',
      avatar: '🚀',
    })
  );

  // Shows name
  assert.match(html, /Margaret Hamilton/);

  // Shows emoji avatar span
  assert.match(html, /🚀/);
  assert.match(html, /data-testid="fingerprint-toast-avatar-emoji"/);
  assert.doesNotMatch(html, /<img/);
});

test('FingerprintToast extracts name and avatar from fingerprint doc', () => {
  const html = renderToStaticMarkup(
    React.createElement(FingerprintToast, {
      mounted: true,
      device: {
        id: 'dev_abc',
        deviceId: 'dev_abc',
        name: 'Katherine Johnson',
        avatarUrl: 'https://goldlabel.pro/images/kj.jpg',
      },
    })
  );

  assert.match(html, /Katherine Johnson/);
  assert.match(html, /src="https:\/\/goldlabel\.pro\/images\/kj\.jpg"/);
  assert.doesNotMatch(html, /<button/i);
});

test('FingerprintToast resolves relative avatar paths against https://private.goldlabel.pro', () => {
  const html = renderToStaticMarkup(
    React.createElement(FingerprintToast, {
      mounted: true,
      device: {
        id: 'dev_rel',
        deviceId: 'dev_rel',
        name: 'Biker Dev',
        avatarUrl: '/svg/characters/biker.svg',
      },
    })
  );

  assert.match(html, /Biker Dev/);
  assert.match(html, /src="https:\/\/private\.goldlabel\.pro\/svg\/characters\/biker\.svg"/);
});

test('FingerprintToast respects position option and styling', () => {
  const htmlTopLeft = renderToStaticMarkup(
    React.createElement(FingerprintToast, {
      mounted: true,
      name: 'Alan Turing',
      position: 'top-left',
    })
  );

  assert.match(htmlTopLeft, /top:\s*20px/);
  assert.match(htmlTopLeft, /left:\s*20px/);
  assert.match(htmlTopLeft, /Alan Turing/);
});

test('Ping renders message toast with input, send button, doc avatar and name, and NO dismiss button', () => {
  const html = renderToStaticMarkup(
    React.createElement(Ping, {
      disabled: true,
      apiKey: 'pk_live_test123',
      initialToast: {
        title: 'Chris says...',
        message: 'Are you seeing this?',
        type: 'event',
      },
      device: {
        id: 'dev_456',
        deviceId: 'dev_456',
        name: 'James Ward',
        avatar: '🚀',
      },
    })
  );

  // 1. Bold title & message
  assert.match(html, /Chris says\.\.\./);
  assert.match(html, /Are you seeing this\?/);

  // 2. Avatar and name from doc
  assert.match(html, /data-testid="notify-toast-name"/);
  assert.match(html, /James Ward/);
  assert.match(html, /data-testid="notify-toast-avatar-emoji"/);
  assert.match(html, /🚀/);

  // 3. Text input and send button
  assert.match(html, /data-testid="notify-toast-reply-input"/);
  assert.match(html, /data-testid="notify-toast-send-button"/);
  assert.match(html, /Send/);

  // 4. No dismiss button (✕)
  assert.doesNotMatch(html, /aria-label="Dismiss notification"/);
  assert.doesNotMatch(html, /✕/);
});

test('Ping renders image avatar from doc when provided as image URL', () => {
  const html = renderToStaticMarkup(
    React.createElement(Ping, {
      disabled: true,
      apiKey: 'pk_live_test123',
      initialToast: {
        title: 'Operator Update',
        message: 'Please check your inbox',
        type: 'event',
      },
      device: {
        id: 'dev_789',
        deviceId: 'dev_789',
        name: 'Sarah Connor',
        avatarUrl: 'https://goldlabel.pro/images/sarah.png',
      },
    })
  );

  assert.match(html, /Sarah Connor/);
  assert.match(html, /data-testid="notify-toast-avatar-img"/);
  assert.match(html, /src="https:\/\/goldlabel\.pro\/images\/sarah\.png"/);
  assert.match(html, /data-testid="notify-toast-reply-input"/);
  assert.match(html, /data-testid="notify-toast-send-button"/);
});

test('Ping renders messaging history with WhatsApp style bubbles for user replies and system messages', () => {
  const html = renderToStaticMarkup(
    React.createElement(Ping, {
      disabled: true,
      apiKey: 'pk_live_test123',
      initialToast: {
        title: 'Chris says...',
        message: 'Welcome back!',
        type: 'event',
      },
      device: {
        id: 'dev_chat_test',
        deviceId: 'dev_chat_test',
        name: 'Grace Hopper',
        avatar: '👩‍💻',
        messages: [
          {
            id: 'm1',
            sender: 'operator',
            title: 'Chris says...',
            message: 'Hello Grace, check this out.',
            timestamp: 1700000000000,
          },
          {
            id: 'm2',
            sender: 'client',
            message: 'Looks great! Where can I sign up?',
            timestamp: 1700000060000,
          },
        ],
      },
    })
  );

  // Chat message container is rendered
  assert.match(html, /data-testid="notify-toast-chat-messages"/);

  // Both operator/system message and user's reply are rendered
  assert.match(html, /Hello Grace, check this out\./);
  assert.match(html, /Looks great! Where can I sign up\?/);

  // WhatsApp styling markers:
  // User reply has green background #005c4b and checkmark ✓✓
  assert.match(html, /#005c4b/);
  assert.match(html, /✓✓/);

  // Operator/system message has dark bubble #1f2c34
  assert.match(html, /#1f2c34/);
});

test('Ping renders minimize iconbutton at top left of message box with down-and-to-the-right icon', () => {
  const html = renderToStaticMarkup(
    React.createElement(Ping, {
      disabled: true,
      apiKey: 'pk_live_test123',
      initialToast: {
        title: 'Chris says...',
        message: 'Can we minimize this?',
        type: 'event',
      },
      device: {
        id: 'dev_min_test',
        name: 'Chris',
      },
    })
  );

  // Minimize button exists
  assert.match(html, /data-testid="notify-toast-minimize-button"/);
  assert.match(html, /aria-label="Minimize messenger"/);

  // Icon points down and to the right (x1="7" y1="7" x2="17" y2="17" and polyline 7 17 17 17 17 7)
  assert.match(html, /data-testid="notify-toast-minimize-icon"/);
  assert.match(html, /x1="7"/);
  assert.match(html, /y1="7"/);
  assert.match(html, /x2="17"/);
  assert.match(html, /y2="17"/);
  assert.match(html, /points="7 17 17 17 17 7"/);
});

test('Ping renders FAB component when minimized, hiding full message box until opened', () => {
  const html = renderToStaticMarkup(
    React.createElement(Ping, {
      disabled: true,
      apiKey: 'pk_live_test123',
      initialMinimized: true,
      initialToast: {
        title: 'Chris says...',
        message: 'Minimized into FAB',
        type: 'event',
      },
    })
  );

  // Message box is NOT rendered
  assert.doesNotMatch(html, /data-testid="notify-fingerprint-event-toast"/);
  assert.doesNotMatch(html, /data-testid="notify-toast-reply-form"/);

  // FAB button is rendered
  assert.match(html, /data-testid="notify-messenger-fab"/);
  assert.match(html, /aria-label="Open messenger"/);
  assert.match(html, /data-testid="notify-messenger-fab-icon"/);
  assert.match(html, /data-testid="notify-messenger-fab-badge"/);
});

test('Ping FAB renders avatar emoji/image when sender avatar is present', () => {
  const htmlEmoji = renderToStaticMarkup(
    React.createElement(Ping, {
      disabled: true,
      apiKey: 'pk_live_test123',
      initialMinimized: true,
      initialToast: {
        title: 'Chris says...',
        message: 'Emoji FAB',
        type: 'event',
      },
      avatar: '🛸',
    })
  );

  assert.match(htmlEmoji, /data-testid="notify-messenger-fab-avatar-emoji"/);
  assert.match(htmlEmoji, /🛸/);

  const htmlImg = renderToStaticMarkup(
    React.createElement(Ping, {
      disabled: true,
      apiKey: 'pk_live_test123',
      initialMinimized: true,
      initialToast: {
        title: 'Chris says...',
        message: 'Image FAB',
        type: 'event',
      },
      avatar: 'https://goldlabel.pro/avatar.jpg',
    })
  );

  assert.match(htmlImg, /data-testid="notify-messenger-fab-avatar-img"/);
  assert.match(htmlImg, /src="https:\/\/goldlabel\.pro\/avatar\.jpg"/);
});

test('Ping renders individual message titles inside each message bubble, not in messenger header', () => {
  const html = renderToStaticMarkup(
    React.createElement(Ping, {
      disabled: true,
      apiKey: 'pk_live_test123',
      device: {
        id: 'dev_multi_msg',
        name: 'Visitor 1',
        messages: [
          {
            id: 'm1',
            sender: 'operator',
            title: 'Chris says...',
            message: 'First update from Chris',
            timestamp: 1700000000000,
          },
          {
            id: 'm2',
            sender: 'operator',
            title: 'Sarah says...',
            message: 'Second update from Sarah',
            timestamp: 1700000010000,
          },
        ],
      },
      initialToast: {
        message: 'First update from Chris',
        type: 'event',
      },
    })
  );

  // Neither "NX° Private Live Update" nor titles exist in header
  assert.doesNotMatch(html, /NX° Private Live Update/);

  // Both message bubbles render their respective individual titles
  assert.match(html, /Chris says\.\.\./);
  assert.match(html, /Sarah says\.\.\./);
  assert.match(html, /First update from Chris/);
  assert.match(html, /Second update from Sarah/);

  // Individual message titles are rendered inside the bubbles
  const titleMatches = html.match(/data-testid="notify-toast-message-title"/g);
  assert.equal(titleMatches?.length, 2);
});

test('NotifyChatHistory is exported and renders shared WhatsApp-style bubbles for operator and client', () => {
  assert.equal(typeof NotifyChatHistory, 'function');
  assert.equal(NotifyChatHistory, FingerprintChatHistory);

  const html = renderToStaticMarkup(
    React.createElement(NotifyChatHistory, {
      testId: 'fingerprint-messages-log',
      maxHeight: '360px',
      messages: [
        {
          id: 'msg-1',
          sender: 'operator',
          title: 'Chris says...',
          message: 'Hello from NX Private operator!',
          timestamp: 1700000000000,
        },
        {
          id: 'msg-2',
          sender: 'client',
          message: 'I can see this on client site!',
          timestamp: 1700000010000,
        },
      ],
    })
  );

  // Uses custom testId
  assert.match(html, /data-testid="fingerprint-messages-log"/);

  // Both messages are rendered
  assert.match(html, /Hello from NX Private operator!/);
  assert.match(html, /I can see this on client site!/);

  // Operator title is rendered
  assert.match(html, /Chris says\.\.\./);

  // WhatsApp colors: Operator dark #1f2c34, User green #005c4b
  assert.match(html, /#1f2c34/);
  assert.match(html, /#005c4b/);

  // Double checkmark rendered with Delivered title
  assert.match(html, /title="Delivered"/);
  assert.match(html, /✓✓/);
});

test('deduplicateNotifyMessages eliminates duplicate messages with different IDs or identical text within 5s', () => {
  assert.equal(typeof deduplicateNotifyMessages, 'function');

  const duplicatedList = [
    {
      id: 'msg_local_123',
      sender: 'operator',
      title: 'Chris says...',
      message: 'Hello client!',
      timestamp: 1700000000000,
    },
    {
      id: 'firestore_auto_doc_id_456',
      sender: 'operator',
      title: 'Chris says...',
      message: 'Hello client!',
      timestamp: 1700000000500, // 500ms later from ingest
    },
    {
      id: 'msg_client_reply',
      sender: 'client',
      message: 'Hello client!', // Same text, but from client
      timestamp: 1700000001000,
    },
    {
      id: 'msg_operator_later',
      sender: 'operator',
      message: 'Hello client!', // Same operator text, but 20 seconds later
      timestamp: 1700000020000,
    },
  ];

  const deduped = deduplicateNotifyMessages(duplicatedList);
  assert.equal(deduped.length, 3);
  assert.equal(deduped[0].id, 'msg_local_123');
  assert.equal(deduped[1].id, 'msg_client_reply');
  assert.equal(deduped[2].id, 'msg_operator_later');
});

test('NotifyChatHistory deduplicates messages passed to it', () => {
  const html = renderToStaticMarkup(
    React.createElement(NotifyChatHistory, {
      testId: 'dedup-test-messages',
      messages: [
        {
          id: 'msg_local',
          sender: 'operator',
          message: 'Checking duplicate rendering',
          timestamp: 1700000000000,
        },
        {
          id: 'msg_server_ingested',
          sender: 'operator',
          message: 'Checking duplicate rendering',
          timestamp: 1700000000250,
        },
      ],
    })
  );

  const bubbleMatches = html.match(/Checking duplicate rendering/g);
  // Exactly 1 occurrence, not 2
  assert.equal(bubbleMatches?.length, 1);
});

test('NotifyChatHistory removes Page: info by default, omitting Page URL label from messages', () => {
  const htmlWithoutPage = renderToStaticMarkup(
    React.createElement(NotifyChatHistory, {
      testId: 'chat-no-page',
      messages: [
        {
          id: 'msg_page_test_1',
          sender: 'operator',
          title: 'Chris says...',
          message: 'Hello without page',
          url: 'https://goldlabel.pro/contact',
          timestamp: 1700000000000,
        },
      ],
    })
  );

  // Does NOT contain "Page:"
  assert.doesNotMatch(htmlWithoutPage, /Page:/);
  assert.doesNotMatch(htmlWithoutPage, /https:\/\/goldlabel\.pro\/contact/);

  // Can explicitly enable showPageUrl if desired
  const htmlWithPage = renderToStaticMarkup(
    React.createElement(NotifyChatHistory, {
      testId: 'chat-with-page',
      showPageUrl: true,
      messages: [
        {
          id: 'msg_page_test_2',
          sender: 'operator',
          title: 'Chris says...',
          message: 'Hello with page',
          url: 'https://goldlabel.pro/contact',
          timestamp: 1700000000000,
        },
      ],
    })
  );

  assert.match(htmlWithPage, /Page:/);
  assert.match(htmlWithPage, /https:\/\/goldlabel\.pro\/contact/);
});

test('Ping stays minimized when minimized in session storage or initialMinimized', () => {
  const html = renderToStaticMarkup(
    React.createElement(Ping, {
      disabled: true,
      apiKey: 'pk_live_test_min',
      initialMinimized: true,
      initialToast: {
        title: 'Chris says...',
        message: 'Should stay in FAB mode',
        type: 'event',
      },
    })
  );

  assert.match(html, /data-testid="notify-messenger-fab"/);
  assert.doesNotMatch(html, /data-testid="notify-fingerprint-event-toast"/);
});

test('resolveNotifyTheme resolves default dark, light, and custom colors', () => {
  // 1. Default (omitted) resolves to dark mode
  const def = resolveNotifyTheme();
  assert.equal(def.mode, 'dark');
  assert.equal(def.colors.primary, '#0CF3DA');
  assert.equal(def.colors.background, 'rgba(8, 29, 32, 0.96)');
  assert.equal(def.colors.text, '#f0fdfc');

  // 2. Light mode
  const light = resolveNotifyTheme('light');
  assert.equal(light.mode, 'light');
  assert.equal(light.colors.primary, '#0d9488');
  assert.equal(light.colors.background, 'rgba(255, 255, 255, 0.96)');
  assert.equal(light.colors.text, '#0f172a');
  assert.equal(light.colors.bubbleOperatorBackground, '#f1f5f9');
  assert.equal(light.colors.bubbleUserBackground, '#dcf8c6');

  // 3. Custom color overrides
  const custom = resolveNotifyTheme('light', {
    background: '#ffffff',
    text: '#111827',
    primary: '#6366f1',
  });
  assert.equal(custom.mode, 'light');
  assert.equal(custom.colors.background, '#ffffff');
  assert.equal(custom.colors.text, '#111827');
  assert.equal(custom.colors.primary, '#6366f1');
  assert.equal(custom.colors.bubbleOperatorTitle, '#6366f1');

  // 4. primaryColor shorthand
  const shorthand = resolveNotifyTheme('dark', undefined, '#e11d48');
  assert.equal(shorthand.colors.primary, '#e11d48');
  assert.equal(shorthand.colors.bubbleOperatorTitle, '#e11d48');
});

test('FingerprintToast supports theme="light" and custom colors', () => {
  // Light theme FingerprintToast
  const lightHtml = renderToStaticMarkup(
    React.createElement(FingerprintToast, {
      mounted: true,
      name: 'Ada Lovelace',
      theme: 'light',
    })
  );
  assert.match(lightHtml, /rgba\(255,\s*255,\s*255,\s*0\.96\)/);
  assert.match(lightHtml, /#0f172a/);

  // Custom colors override
  const customHtml = renderToStaticMarkup(
    React.createElement(FingerprintToast, {
      mounted: true,
      name: 'Ada Lovelace',
      theme: 'light',
      colors: {
        background: '#fef3c7',
        text: '#78350f',
        border: '#fde68a',
      },
    })
  );
  assert.match(customHtml, /#fef3c7/);
  assert.match(customHtml, /#78350f/);
  assert.match(customHtml, /#fde68a/);
});

test('Ping supports light mode and custom theme colors passed from parent component', () => {
  // 1. Light theme Ping with message toast and reply form
  const htmlLight = renderToStaticMarkup(
    React.createElement(Ping, {
      disabled: true,
      apiKey: 'pk_live_light_test',
      theme: 'light',
      initialToast: {
        title: 'Support Desk',
        message: 'How can we help?',
        type: 'event',
      },
      device: {
        id: 'dev_light',
        deviceId: 'dev_light',
        name: 'Linus Torvalds',
        avatar: '🐧',
      },
    })
  );

  // Background and text use light theme palette
  assert.match(htmlLight, /rgba\(255,\s*255,\s*255,\s*0\.96\)/);
  assert.match(htmlLight, /#0f172a/);
  assert.match(htmlLight, /#0d9488/); // light primary default on send button

  // 2. Custom color overrides passed by parent
  const htmlCustom = renderToStaticMarkup(
    React.createElement(Ping, {
      disabled: true,
      apiKey: 'pk_live_custom_test',
      theme: 'light',
      primaryColor: '#8b5cf6',
      colors: {
        background: '#ffffff',
        text: '#1e293b',
        border: '#e2e8f0',
      },
      initialToast: {
        title: 'Custom Brand',
        message: 'Custom styled messenger',
        type: 'event',
      },
      device: {
        id: 'dev_custom',
        deviceId: 'dev_custom',
        name: 'Brendan Eich',
      },
    })
  );

  assert.match(htmlCustom, /#ffffff/);
  assert.match(htmlCustom, /#1e293b/);
  assert.match(htmlCustom, /#8b5cf6/);
});

test('NotifyChatHistory renders light theme WhatsApp bubbles and accepts color overrides', () => {
  const html = renderToStaticMarkup(
    React.createElement(NotifyChatHistory, {
      testId: 'light-chat-history',
      theme: 'light',
      messages: [
        {
          id: 'm1',
          sender: 'operator',
          title: 'Agent',
          message: 'Hello light client',
          timestamp: 1700000000000,
        },
        {
          id: 'm2',
          sender: 'client',
          message: 'Reply in light mode',
          timestamp: 1700000002000,
        },
      ],
    })
  );

  // Light operator bubble #f1f5f9
  assert.match(html, /#f1f5f9/);
  // Light user bubble #dcf8c6
  assert.match(html, /#dcf8c6/);
});

