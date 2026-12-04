# Getting Started

Learn how to install, configure, and render your first Flash movie using `@goldlabelapps/flash`.

## Prerequisites & Installation

`@goldlabelapps/flash` is packaged as an ES module and requires React 18 or 19 alongside GSAP 3:

```bash
pnpm add @goldlabelapps/flash gsap
```

If you are using npm or yarn:

```bash
npm install @goldlabelapps/flash gsap
# or
yarn add @goldlabelapps/flash gsap
```

### Peer Dependencies

Ensure your project declares the following peer dependencies:

| Package | Version | Required | Purpose |
| :--- | :--- | :--- | :--- |
| `react` | `^18.0.0 \|\| ^19.0.0` | Yes | Core component runtime |
| `react-dom` | `^18.0.0 \|\| ^19.0.0` | Yes | DOM rendering |
| `gsap` | `^3.0.0` | Yes | Animation timeline engine |
| `@mui/material` | `^5.0.0 \|\| ^6.0.0` | Optional | Used by specific UI-backed MovieClips |

---

## Next.js App Router Setup

The package entry declares `'use client'`. If you are building with Next.js App Router (`app/` directory), import and render Flash components within Client Components:

```tsx
// app/components/HeroAnimation.tsx
'use client';

import { Flash } from '@goldlabelapps/flash';

export function HeroAnimation() {
  return (
    <Flash
      movie="logo"
      width={320}
      height={240}
      color="#0f172a"
      loop
      autoPlay
    />
  );
}
```

---

## Hello Flash Movie

To display an animated movie in 3 lines of code:

```tsx
import { Flash } from '@goldlabelapps/flash';

export default function App() {
  return <Flash movie="pingpong" width={400} height={300} loop />;
}
```

This mounts a bounded stage, initializes the `pingpong` ActionScript timeline, attaches the visual `Pingpongball` MovieClip, and begins looping the animation automatically.

---

## External Playback Controls via Ref

Pass a React ref to `<Flash />` to acquire a `FlashHandle`:

```tsx
import { useRef } from 'react';
import { Flash, type FlashHandle } from '@goldlabelapps/flash';

export function MovieWithControls() {
  const flashRef = useRef<FlashHandle>(null);

  return (
    <div>
      <Flash
        ref={flashRef}
        movie="logo"
        width={320}
        height={240}
        autoPlay={false}
      />
      <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
        <button onClick={() => flashRef.current?.play()}>Play</button>
        <button onClick={() => flashRef.current?.pause()}>Pause</button>
        <button onClick={() => flashRef.current?.restart()}>Restart</button>
        <button onClick={() => flashRef.current?.corkScrew('in')}>Corkscrew In</button>
      </div>
    </div>
  );
}
```

Continue to [Architecture & Mental Model](./architecture.md) to understand how the stage, MovieClips, and ActionScripts interconnect.
