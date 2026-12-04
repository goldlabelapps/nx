---
title: Packages
description: Public npm packages from Goldlabel Apps
icon: npm
tags: npm, packages, Goldlabel Apps, NX°,
image: nx
---

Goldlabel Apps publishes a collection of focused React, Next.js, Node.js, and TypeScript packages to npm. They can be used independently or combined to build NX° and Goldlabel applications. Each package has its own public API and release cycle.

## Public packages

### UI and application foundations

- [`@goldlabelapps/theme`](https://www.npmjs.com/package/@goldlabelapps/theme) provides shared Tailwind CSS v4 and Next.js theme tokens, UI primitives, navigation, layout components, and showcase blocks.
- [`@goldlabelapps/uberedux`](https://www.npmjs.com/package/@goldlabelapps/uberedux) provides a shared Redux store, providers, typed hooks, dynamic state helpers, and persisted theme preferences for React applications.

### Product capabilities

- [`@goldlabelapps/notify`](https://www.npmjs.com/package/@goldlabelapps/notify) defines channel-neutral notification contracts and dispatching. Provider adapters can connect email, WhatsApp, Slack, push, SMS, in-app, or webhook services.
- [`@goldlabelapps/devices`](https://www.npmjs.com/package/@goldlabelapps/devices) provides React components and state helpers for collecting, fingerprinting, and syncing unique visitor device telemetry.
- [`@goldlabelapps/flash`](https://www.npmjs.com/package/@goldlabelapps/flash) is a lightweight React and TypeScript library inspired by the Flash programming model, with stages, MovieClips, GSAP-backed animation, and playback controls.

### Developer tooling and agent infrastructure

- [`@goldlabelapps/cli`](https://www.npmjs.com/package/@goldlabelapps/cli) is an interactive, cross-platform command-line toolchain for setting up, developing, testing, and diagnosing NX° and Goldlabel workspaces.
- [`@goldlabelapps/agent-layer`](https://www.npmjs.com/package/@goldlabelapps/agent-layer) explores an agent-consumable web layer: structured, queryable information and machine-actionable capabilities alongside the human-facing site.

## Installing a package

Install only the package your application needs with npm or pnpm:

```bash
npm install @goldlabelapps/theme
```

```bash
pnpm add @goldlabelapps/theme
```

See each package's npm page for its current installation requirements, API, peer dependencies, and release notes. Packages that share application context are designed to work together, but no single package is required for all others.

