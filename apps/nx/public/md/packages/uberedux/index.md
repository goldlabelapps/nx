---
title: Uberedux
description: "@goldlabelapps/uberedux"
icon: docs
tags: redux, state-management, react
image: uberedux
---

Zero config Redux pattern

> [CleverText text="Otherwise you'd be back in jQuery callback hell. Nobody wants that."] 

Uberedux is a simple, zero-config wrapper around Redux. It plugs cleanly into how the app already works and gives you the global state access you need without boilerplate or fuss. There’s nothing clever here — and that’s the point. Uberedux is fast, familiar, and already done for you.

If you've used Redux before, you already know how to use Uberedux. If you haven't, don't worry — the basics are dead simple. Actions update the store. Components subscribe to the parts they care about. That’s it.

We’ve trimmed the fat: no reducers to wire up manually, no sprawling folder trees, no indirection. Instead, you get a single useSlice() hook that gives you what you need, when you need it — whether that's in a form field, a route guard, or a floating modal.

Uberedux isn’t trying to win design awards. It's just here to work — cleanly, quietly, and consistently across your app. No surprises. No rewrites. Just state management that stays out of your way.


# `@goldlabelapps/uberedux`

Shared Redux store, providers, theme preference store, and custom React hooks used across Gold Label Apps and NX client applications.

## Features

- **Global Redux Store**: Dynamic key-value state slice (`redux`) with dot-notation object update actions (`setUbereduxKey`) and state reset (`resetUberedux`).
- **React Server Components (RSC) Compatible**: Ready for Next.js App Router and React 18/19 with `'use client'` pragmas.
- **Theme Preference Store**: Persisted theme management store backed by `redux-persist` supporting `'light'`, `'dark'`, and `'system'` modes.
- **TypeScript Support**: Full type safety with exported interfaces for root states, dispatch, and theme preferences.

---

## Installation

```bash
npm install @goldlabelapps/uberedux @reduxjs/toolkit react react-redux redux redux-persist
# or
yarn add @goldlabelapps/uberedux @reduxjs/toolkit react react-redux redux redux-persist
# or
pnpm add @goldlabelapps/uberedux @reduxjs/toolkit react react-redux redux redux-persist
```

---

## Usage

### 1. Global Redux Store & Provider

Wrap your React app tree with `UbereduxProvider`:

```tsx
// app/providers.tsx or index.tsx
import { UbereduxProvider } from '@goldlabelapps/uberedux';

export function Providers({ children }: { children: React.ReactNode }) {
  return <UbereduxProvider>{children}</UbereduxProvider>;
}
```

### 2. Reading and Dispatching State

Use `useSlice` to read state properties and `useDispatch` with `setUbereduxKey` or `resetUberedux` to update state:

```tsx
import { useDispatch, useSlice, setUbereduxKey, resetUberedux } from '@goldlabelapps/uberedux';

export function UserSettings() {
  const state = useSlice();
  const dispatch = useDispatch();

  const handleToggleTheme = () => {
    // Supports nested key paths via dot notation
    dispatch(setUbereduxKey({ key: 'user.preferences.notifications', value: true }));
  };

  const handleReset = () => {
    dispatch(resetUberedux());
  };

  return (
    <div>
      <p>Notifications: {String(state.user?.preferences?.notifications)}</p>
      <button onClick={handleToggleTheme}>Enable Notifications</button>
      <button onClick={handleReset}>Reset State</button>
    </div>
  );
}
```

### 3. Theme Preference Store

A dedicated persisted store for client theme mode (`light` | `dark` | `system`):

```tsx
import {
  themePreferenceStore,
  setPersistedThemeMode,
  clearPersistedThemeMode,
  selectPersistedThemeMode,
  readPersistedThemeModeFromStorage,
} from '@goldlabelapps/uberedux';

// Set mode
themePreferenceStore.dispatch(setPersistedThemeMode('dark'));

// Select current mode
const currentMode = selectPersistedThemeMode(themePreferenceStore.getState());

// Read directly from storage (useful for SSR initial theme hydration script)
const storedMode = readPersistedThemeModeFromStorage();

// Clear theme preference
themePreferenceStore.dispatch(clearPersistedThemeMode());
```

