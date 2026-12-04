# @goldlabelapps/notify

[![npm version](https://img.shields.io/npm/v/@goldlabelapps/notify.svg?color=cb3837)](https://www.npmjs.com/package/@goldlabelapps/notify)
[![license](https://img.shields.io/npm/l/@goldlabelapps/notify.svg?color=blue)](https://github.com/goldlabelapps/nx-private/blob/main/packages/notify/package.json)
[![types](https://img.shields.io/badge/types-TypeScript%205-blue.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18%20%7C%2019-61dafb.svg)](https://react.dev/)

> Unified, channel-neutral telemetry, transactional email, and real-time Firestore synchronization SDK for modern web applications.

`@goldlabelapps/notify` provides client-side primitives for collecting hardware-entropy device telemetry, dispatching transactional emails, and subscribing in real time to Firestore event streams.

The SDK is architected around a **zero-credential-exposure** model: client applications collect client signals and subscribe to notifications using scoped, public `apiKey` identifiers and client-side Firestore listeners, while sensitive email credentials, bot classification algorithms, and database mutations remain secured behind your ingestion API.

---

## Table of Contents

- [Features](#features)
- [Architecture & Security](#architecture--security)
- [Installation](#installation)
- [Quick Start](#quick-start)
- [Core Modules & Usage](#core-modules--usage)
  - [1. Device Telemetry & Pings](#1-device-telemetry--pings)
  - [2. Unified Notify Client](#2-unified-notify-client)
  - [3. Real-Time Firestore Synchronization](#3-real-time-firestore-synchronization)
  - [4. Transactional Email Templates](#4-transactional-email-templates)
- [Configuration & Environment Variables](#configuration--environment-variables)
- [TypeScript Support](#typescript-support)
- [License](#license)

---

## Features

- ⚡ **Stateless Device Telemetry & Fingerprinting**: Combines canvas rendering entropy, WebGL GPU detection, screen/hardware geometry, and `@fingerprintjs/fingerprintjs` into a persistent device identity without tracking cookies.
- 📧 **Branded Transactional Email Templates**: Responsive, dark-mode email layouts (`newUser`, `basic`, `share`) with British English date formatting, XSS-safe escaping, and dual HTML/plaintext outputs.
- 🔥 **Live Firestore Synchronization**: React hooks and headless components for live device presence, real-time message streams, unread badges, and operator intervention events.
- 🛡️ **Zero Secret Leakage**: No server-side service account keys, Resend tokens, or database write secrets are bundled into client distributions.
- 🧩 **First-Class React 18 & 19 Support**: Built with `'use client'` directives, `useSyncExternalStore` hydration safety, and Next.js App Router compatibility.

---

## Architecture & Security

```
┌────────────────────────────────────────────────────────┐
│                   Browser Client                       │
│  @goldlabelapps/notify                                 │
│  ├─ <Ping /> & usePing() (Client Telemetry)            │
│  ├─ useNotifyMessages() (Live Firestore onSnapshot)   │
│  └─ NotifyClient (Unified POST Dispatcher)             │
└──────────────────────────┬─────────────────────────────┘
                           │
       apiKey Authenticated│  Direct Firestore Read
       POST JSON Requests  │  (via client security rules)
                           │
                           ▼
┌────────────────────────────────────────────────────────┐
│             Private Ingestion Endpoint                 │
│  https://private.goldlabel.pro/api/notify/*            │
│  ├─ POST /ping      (Telemetry, Geo, Classification)   │
│  ├─ POST /email     (Transactional Delivery via Resend)│
│  └─ POST /message   (Firestore Persistence & Fanout)   │
└────────────────────────────────────────────────────────┘
```

---

## Installation

```bash
# pnpm
pnpm add @goldlabelapps/notify

# npm
npm install @goldlabelapps/notify

# yarn
yarn add @goldlabelapps/notify
```

---

## Quick Start

### 1. Initialize the Unified Client

```typescript
import { createNotifyClient } from "@goldlabelapps/notify";

const notify = createNotifyClient({
  apiKey: "pk_test_example",
});

// Dispatch an email
await notify.sendEmail({
  to: "user@example.com",
  subject: "Welcome to our platform!",
  body: "Thank you for joining.",
});

// Dispatch a real-time message
await notify.sendMessage({
  title: "New Update",
  body: "Version 2.0 has been deployed.",
  url: "/changelog",
});
```

### 2. Automatic Heartbeat Ping in React

Mount `<Ping />` once in your root layout to collect non-invasive hardware telemetry and log device visits:

```tsx
// app/layout.tsx
import { Ping } from "@goldlabelapps/notify";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {/* Pass theme="light" or "dark", along with custom colors if needed */}
        <Ping
          apiKey={process.env.NEXT_PUBLIC_NOTIFY_API_KEY}
          theme="light" // "dark" (default) or "light"
          primaryColor="#0d9488"
          colors={{
            background: "#ffffff",
            text: "#0f172a",
          }}
        />
        {children}
      </body>
    </html>
  );
}
```

#### Theme & Colors Configuration

`<Ping />`, `<FingerprintToast />`, and `<NotifyChatHistory />` support `light` and `dark` mode, as well as granular color palette overrides passed by their parent component:

```tsx
<Ping
  theme="light" // 'dark' | 'light' (defaults to 'dark' for backward compatibility)
  primaryColor="#2563eb" // Quick override for primary buttons, highlights & badges
  colors={{
    background: "#ffffff",
    text: "#0f172a",
    border: "rgba(15, 23, 42, 0.12)",
    inputBackground: "#f8fafc",
    inputText: "#0f172a",
    bubbleOperatorBackground: "#f1f5f9",
    bubbleUserBackground: "#dcf8c6",
  }}
/>
```

---

## Core Modules & Usage

### 1. Device Telemetry & Pings

Collect client hardware, screen, browser, and bot-signal telemetry:

```tsx
import {
  collectDeviceTelemetry,
  sendPing,
  usePing,
  FingerprintToast,
} from "@goldlabelapps/notify";

// Programmatic telemetry collection
const telemetry = await collectDeviceTelemetry({
  app: "customer-portal",
  section: "checkout",
});

// Manual ping dispatch
await sendPing({
  apiKey: "pk_live_your_key",
  waitForInteraction: true, // Only fires once the user scrolls, clicks, or types
  metadata: { section: "billing" },
  onSuccess: (result) => {
    console.log("Ping recorded. New visitor?", result.isNew);
  },
});

// Real-time visitor recognition toast
export function VisitorToast() {
  return <FingerprintToast position="bottom-right" durationMs={4000} />;
}
```

---

### 2. Unified Notify Client

Use `NotifyClient` for programmatic notification calls:

```typescript
import { NotifyClient } from "@goldlabelapps/notify";

const client = new NotifyClient({
  apiKey: "pk_live_your_key",
  baseUrl: "https://private.goldlabel.pro/api", // Defaults to managed endpoint
});

// Send email
await client.sendEmail({
  to: "customer@example.com",
  subject: "Order Confirmation",
  body: "Your order #12345 has been confirmed.",
});

// Send in-app message
await client.sendMessage({
  title: "Order Shipped",
  body: "Tracking number #12345 is on its way.",
  url: "/orders/12345",
});
```

---

### 3. Real-Time Firestore Synchronization

Connect React components directly to real-time Firestore listeners:

```tsx
import {
  useNotifyMessages,
  useNotifyCurrentDevice,
  NotifyRealtimeListener,
} from "@goldlabelapps/notify";

export function NotificationsDrawer({ userId }: { userId: string }) {
  const { messages, unreadCount, markAsRead } = useNotifyMessages({
    userId,
    onNewMessage: (msg) => {
      console.log("Incoming message:", msg.title);
    },
  });

  return (
    <div>
      <h3>Notifications ({unreadCount} unread)</h3>
      <ul>
        {messages.map((m) => (
          <li key={m.id} onClick={() => markAsRead(m.id)}>
            <strong>{m.title}</strong>: {m.body}
          </li>
        ))}
      </ul>
    </div>
  );
}
```

---

### 4. Transactional Email Templates

Render responsive, production-ready HTML emails directly:

```typescript
import {
  buildNewUserEmailHtml,
  buildNewUserEmailText,
  buildBasicEmailHtml,
  sendTemplatedEmail,
} from "@goldlabelapps/notify";

// 1. Generate dark-mode branded welcome email
const html = buildNewUserEmailHtml({
  uid: "usr_9921",
  email: "alex@example.com",
  displayName: "Alex Morgan",
  appName: "Acme Cloud",
  appUrl: "https://acme.com",
  badgeLabel: "✦ Verified Account",
  heading: "Welcome to Acme Cloud",
  ctaLabel: "Get Started →",
});

const text = buildNewUserEmailText({
  uid: "usr_9921",
  email: "alex@example.com",
  appName: "Acme Cloud",
});

// 2. Dispatch via configured email provider
await sendTemplatedEmail({
  apiKey: process.env.NOTIFY_API_KEY,
  payload: {
    to: "alex@example.com",
    subject: "Welcome to Acme Cloud",
    html,
    text,
  },
});
```

---

## Configuration & Environment Variables

| Variable | Description | Client / Server |
|:---|:---|:---|
| `NEXT_PUBLIC_NOTIFY_API_KEY` | Public client API key for ping telemetry | Client |
| `NOTIFY_API_KEY` | Server-side API key for `sendTemplatedEmail` | Server |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Firebase Web API Key for client Firestore | Client |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Firebase Project ID | Client |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Firebase Web Application ID | Client |

---

## TypeScript Support

`@goldlabelapps/notify` is written in TypeScript and provides complete type definitions out of the box. All interfaces, component props, and payload schemas are exported directly:

```typescript
import type {
  DeviceTelemetry,
  PingOptions,
  PingResult,
  NotifyEmailClientOptions,
  NotifyMessageOptions,
  NotifyFingerprintDoc,
  NotifyMessageDoc,
  NewUserEmailTemplateProps,
  BasicEmailTemplateProps,
} from "@goldlabelapps/notify";
```

---

## Contributing & Development

```bash
# Build TypeScript and bundle ESM imports
pnpm run build

# Run unit and integration tests
pnpm run test

# Type checking
pnpm run type-check
```

---

## License

MIT © [Goldlabel](https://goldlabel.pro)
