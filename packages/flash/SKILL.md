---
name: flash
description: Author interactive React + GSAP animations, custom stages, MovieClips, ActionScript timelines, and audio effects with @goldlabelapps/flash. Use whenever asked to create a Flash movie, build animated banners, or compose stages using the Flash programming model.
---

# @goldlabelapps/flash

`@goldlabelapps/flash` brings the classic Flash authoring model to React, TypeScript, and GSAP. Use this skill to compose stages, MovieClips, ActionScript timelines, and decoupled sound effects without guessing props or mixing animation logic into presentational components. Full manual documentation is available in [docs/](./docs/).

## Prerequisites & Environment

- **Peer dependencies**: `react` (>= 18), `react-dom` (>= 18), `gsap` (>= 3), and `@mui/material` (>= 5, optional/peer for UI-backed MovieClips).
- **Next.js App Router**: The package entry includes `'use client'`. Any component using hooks, `ref` playback controls, or GSAP timelines must be rendered inside a Client Component.

## Mental Model (3 Layers)

1. **Stage (`<Stage />` / `<Flash />`)**: Bounded render surface (`width`, `height`, `color`, `className`, `style`).
2. **MovieClips**: Presentational React components that render DOM, SVG, or typography. Keep MovieClips purely visual without embedded GSAP timeline loops.
3. **ActionScript**: GSAP timeline factories (`ActionScriptFactory`) and imperative DOM helpers (`asMovieClip`, `corkScrew`) that drive motion, transitions, and playback.

## Quick Recipes

### 1. Render a Built-in `<Flash />` Movie

Use `<Flash />` when you want an out-of-the-box stage + MovieClip + ActionScript pair:

```tsx
import { useRef } from 'react';
import { Flash, type FlashHandle } from '@goldlabelapps/flash';

export function HeroStage() {
  const flashRef = useRef<FlashHandle>(null);

  return (
    <>
      <Flash
        ref={flashRef}
        movie="pingpong"
        width={400}
        height={300}
        color="#111827"
        loop
        autoPlay
        debug={false}
      />
      <button onClick={() => flashRef.current?.play()}>Play</button>
      <button onClick={() => flashRef.current?.pause()}>Pause</button>
      <button onClick={() => flashRef.current?.restart()}>Restart</button>
      <button onClick={() => flashRef.current?.corkScrew?.('in')}>Corkscrew In</button>
    </>
  );
}
```

Built-in `movie` values rendered by `<Flash />`:
- `'logo'`, `'nx'`
- `'pingpong'`
- `'loading'`, `'NXLoading'`
- `'sprite'`, `'sprite-demo'`
- `'blackjack'`

> Note: `<Flash />` does not accept `children`. For custom MovieClip JSX, use `<Stage />` instead.

### 2. Custom MovieClip + `<Stage />` + `asMovieClip`

Wrap any DOM element with `asMovieClip(element)` for Flash-style imperative chaining (`corkScrew`, `fadeIn`, `fadeOut`, `play`, `pause`):

```tsx
import { useEffect, useRef } from 'react';
import { Stage, asMovieClip } from '@goldlabelapps/flash';

export function CustomBanner() {
  const clipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mc = asMovieClip(clipRef.current);
    if (!mc) return;

    mc.corkScrew('in', { duration: 1.2, rotations: 2 });

    const timer = setTimeout(() => {
      mc.fadeOut({ duration: 0.4 });
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <Stage width={400} height={200} color="#0f172a">
      <div ref={clipRef}>Ready for Launch</div>
    </Stage>
  );
}
```

### 3. Register and Run a Custom ActionScript

Keep GSAP choreography in an `ActionScriptFactory`:

```tsx
import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { Stage, registerActionScript, getActionScript } from '@goldlabelapps/flash';

registerActionScript('pulse-badge', ({ target, loop = false, speed = 1, onComplete }) => {
  const tl = gsap.timeline({ repeat: loop ? -1 : 0, onComplete });
  tl.timeScale(speed);
  tl.to(target, { scale: 1.08, duration: 0.45, yoyo: true, repeat: 1 });
  return tl;
});

export function PulseBadge() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const target = ref.current;
    const factory = getActionScript('pulse-badge');
    if (!target || !factory) return;

    const tl = factory({ target, loop: true, speed: 1 });
    return () => {
      tl.kill();
    };
  }, []);

  return (
    <Stage width={240} height={120}>
      <div ref={ref}>LIVE</div>
    </Stage>
  );
}
```

### 4. Standalone MovieClips & Effects

Import MovieClips directly when you do not need a `<Flash />` wrapper:

- **Typography**: `TitleText` (auto-sizing headline with `autoSize`), `CleverText` (typewriter with `markdown`, `speed`, `cursor`, `active`, `onFinish`), `BlingText` (shimmer sweep text).
- **Loaders & Avatars**: `NXLoader`, `LoadingMC` (aliased as `NXLoading`), `CharacterAvatar` (with `CHARACTER_NAMES`).
- **Graphics & Overlays**: `Logo`, `Pingpongball`, `LightningBolt`, `SpriteMC` (aliased as `Sprite`), `SpriteArtwork`, `ImageMC`, `AdvertOverlay`, `TraceMC`, `Icons.*`.
- **Games & Particles**: `Blackjack`, `PlayingCards.*`, `fireConfetti(options)`.

### 5. Sound System

Wrap your tree in `<SoundWrapper />` and trigger sounds via `useSound()` or `playSound()`:

```tsx
import { SoundWrapper, playSound, useSound } from '@goldlabelapps/flash';

function Controls() {
  const { play } = useSound();

  return (
    <>
      <button onClick={() => play('button-click')}>Hook Sound</button>
      <button onClick={() => playSound('confirm', { volume: 0.8 })}>Event Sound</button>
    </>
  );
}

export function App() {
  return (
    <SoundWrapper basePath="/mp3" preload>
      <Controls />
    </SoundWrapper>
  );
}
```

Built-in sound slugs (`BuiltinSoundSlug`): `'button-click'`, `'confirm'`, `'error'`, `'hover'`, `'notification'`, `'toggle'`, plus any custom string slug mapped in `manifest`.

### 6. Interaction System (Keystrokes & Viewport Taps)

Listen for keystrokes or viewport tap/click interactions using hooks or declarative components:

```tsx
import { useKeyStroke, useTap, Stage } from '@goldlabelapps/flash';

export function InteractiveStage() {
  // Listen for Escape or Arrow keys, automatically ignoring form inputs
  useKeyStroke(
    (detail) => {
      console.log('Key pressed:', detail.key);
    },
    { keys: ['Escape', 'ArrowRight', 'ArrowLeft'] }
  );

  // Listen for viewport taps/clicks with normalised 0..1 coordinates
  useTap((detail) => {
    console.log(`Tapped viewport at: ${detail.clientX}, ${detail.clientY}`);
    console.log(`Normalised: ${detail.normalizedX}, ${detail.normalizedY}`);
  });

  return (
    <Stage listenInteractions width="100%" height={400} color="#0f172a">
      <div>Stage Content</div>
    </Stage>
  );
}
```

Dispatched events: `FLASH_KEYSTROKE_EVENT` (`flash:keystroke`) and `FLASH_TAP_EVENT` (`flash:tap`). Imperative triggers: `dispatchKeyStroke()` and `dispatchTap()`.

## Rules & Anti-Patterns

- **Do not** embed `gsap.timeline()` loops directly inside presentational MovieClip components; place timelines in ActionScript factories.
- **Always** call `tl.kill()` inside `useEffect` cleanup when driving custom ActionScripts.
- **Do not** pass children to `<Flash />`; use `<Stage />` for custom child layouts.
- **Check** `asMovieClip(el)` for `null` before calling chained methods, as `ref.current` may be unset on initial render.
