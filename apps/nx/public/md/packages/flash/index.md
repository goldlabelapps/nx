---
title: Flash
description: "@goldlabelapps/flash"
category: Packages
icon: flash
tags: flash, packages, react, typescript, actionscript, gsap, animation
image: flash
---

## Flash (`@goldlabelapps/flash`)

> A lightweight React + TypeScript library inspired by the classic Flash programming model.

This repository is intentionally being built in small steps rather than as a full port all at once. The current package is a minimal, buildable library foundation with a public `Flash` component, a simple stage wrapper, and a few example movie clips and GSAP-driven movie definitions.


## Key Concepts & Architecture

### 1. Stage (`<Stage />`)
The visual backdrop surface and layout container for Flash content. It controls dimensions (`width`, `height`), background color, and root container styles.

### 2. Flash Engine (`<Flash />`)
The main runtime component used to embed and execute animated Flash movies by name. It supports auto-play, looping, custom background colors, and a debug overlay.

```tsx
import { Flash } from '@goldlabelapps/flash';

<Flash 
  movie="pingpong" 
  width="100%" 
  height={300} 
  loop 
  autoPlay 
  debug 
/>
```

### 3. MovieClips
Presentational visual primitives modeled after Flash MovieClip symbols:
- **`Logo`**: Customizable brand emblem MovieClip.
- **`Pingpongball`**: Presentational vector graphics primitive.
- **`LightningBolt`**: Animated electric bolt clip.
- **`CleverText`**: Typewriter-style animated text element.
- **`TraceMC`**: On-stage debug overlay element.
- **`Sprite` / `SpriteMC`**: Scalable SVG character sprite with 8-directional facing and walking frame cycles.

### 4. ActionScript Extensibility (`registerActionScript`)
Animations in `@goldlabelapps/flash` are driven by ActionScript definitions—GSAP timeline factory functions. You can register custom ActionScripts dynamically to extend the library without touching core runtime code.

```tsx
import { registerActionScript, Flash } from '@goldlabelapps/flash';
import { gsap } from 'gsap';

// Register custom ActionScript timeline factory
registerActionScript('spinPulse', ({ target, loop }) => {
  const tl = gsap.timeline({ repeat: loop ? -1 : 0, yoyo: true });
  tl.to(target, { rotation: 360, scale: 1.4, duration: 1.5, ease: 'back.inOut(1.7)' });
  return tl;
});

// Render the movie in a Flash component
<Flash movie="spinPulse" width={400} height={300} loop autoPlay />
```

## Documentation Topics

- [Sprite](./sprite.md) - 8-directional vector character sprite documentation and usage guide.


## Current status

The library currently includes:

- a minimal `Flash` public component
- a `Stage` rendering surface
- a presentational `Pingpongball` MovieClip
- a minimal `Logo` MovieClip
- GSAP-backed ActionScript definitions for `pingpong` and `logo`
- ActionScript lookup via a lightweight registry
- a ref-based playback API (`play`, `pause`, `restart`)
- an optional `TraceMC` debug overlay
- strict TypeScript and a working build pipeline

This is not yet a full Flash runtime, but the package is ready to be published to npm as a buildable foundation that reflects the incremental direction described in the project goals.

## Installation

From this repository:

```bash
pnpm install
pnpm build
```

The package is designed to be consumed as a library, not as an app.

## Public API

```tsx
import { Flash } from '@goldlabelapps/flash';

export default function App() {
  return (
    <Flash
      movie="pingpong"
      width={300}
      height={250}
      color="black"
      loop
    />
  );
}
```

Optional debug output:

```tsx
<Flash movie="logo" debug />
```

Playback controls can be accessed via `ref`:

```tsx
import { useRef } from 'react';
import { Flash, type FlashHandle } from '@goldlabelapps/flash';

export default function App() {
  const ref = useRef<FlashHandle>(null);

  return (
    <>
      <Flash ref={ref} movie="pingpong" width={300} height={250} color="black" />
      <button onClick={() => ref.current?.play()}>Play</button>
      <button onClick={() => ref.current?.pause()}>Pause</button>
      <button onClick={() => ref.current?.restart()}>Restart</button>
    </>
  );
}

### Sound Effects & SoundWrapper

Attach sound effects to events using `SoundWrapper` and `playSound`:

```tsx
import { Flash, SoundWrapper, playSound, useSound } from '@goldlabelapps/flash';

export default function App() {
  const { playSound: playHover } = useSound('hover');

  return (
    <SoundWrapper basePath="/mp3">
      <Flash movie="pingpong" width={300} height={250} color="black" />
      
      <button onClick={() => playSound('button-click')}>
        Click Me (Sound Effect)
      </button>

      <button onMouseEnter={() => playHover()}>
        Hover Sound
      </button>
    </SoundWrapper>
  );
}
```

Supported default sound slugs matching `/mp3/manifest.json`:
- `button-click`
- `confirm`
- `error`
- `hover`
- `notification`
- `toggle`

```

## Core concepts

### Flash

The top-level public component. It accepts a `movie` name and renders the relevant movie on a stage.

### Stage

A simple render surface responsible for dimensions and presentation.

### MovieClip

A visual component rendered on the stage. These are intentionally presentational and do not contain timeline logic.

### ActionScript

A GSAP-driven definition. It owns animation timing and is selected via the ActionScript registry.

### TraceMC

A lightweight debug overlay that can be enabled temporarily for troubleshooting and inspection.

## Project structure

```text
src/
├── Flash.tsx
├── Stage.tsx
├── ActionScript.ts
├── ActionScript/
│   ├── pingpong.ts
│   └── logo.ts
├── MovieClips/
│   ├── TraceMC.tsx
│   ├── Pingpongball.tsx
│   └── Logo.tsx
├── __tests__/
│   ├── Flash.layout.test.tsx
│   ├── Flash.animation.test.tsx
│   ├── Flash.debug.test.tsx
│   └── ActionScript.test.ts
└── index.ts
```

## Development philosophy

- build incrementally
- keep the public API clean
- avoid premature abstractions
- only add runtime complexity when it is actually required
- prefer a simple registry over a giant `switch` statement
- keep Redux and other app-specific state out unless it becomes genuinely necessary

## Quality bar

The package is kept to strict TypeScript, a working build, and passing test coverage for the incremental features we add.

## Next direction

The next work is to continue porting small, useful Flash-style components and movie definitions while keeping the API stable and the package independent from any host application assumptions.

Avoid unnecessary classes.

Prefer simple functions/components where appropriate.

Keep MovieClips presentational.

Keep animation in ActionScript.

Keep runtime coordination in Stage.

Keep public APIs small.

Avoid leaking internal implementation details.

Do not couple the package to a particular framework beyond React.

Do not make speculative abstractions.

Do not solve problems we haven't encountered yet.
