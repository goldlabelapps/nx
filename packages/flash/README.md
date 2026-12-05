# @goldlabelapps/flash

> A lightweight React + TypeScript library inspired by the classic Flash programming model.

`@goldlabelapps/flash` brings the declarative feel of the classic Flash authoring model to modern React and GSAP. It provides a visual **Stage**, presentational **MovieClips**, timeline-driven **ActionScript** animation definitions, sound management, and DOM helper wrappers.

---

## Features

- **`<Flash />` stage & runtime**: Top-level stage component with ref-based playback control (`play`, `pause`, `restart`, `corkScrew`).
- **ActionScript Timeline Engine**: GSAP-powered motion scripts with built-in registry lookup (`pingpong`, `logo`, `corkscrew`, `blackjack`, `loading`, `sprite`, etc.) and custom ActionScript registration.
- **`asMovieClip` Helper**: Wrap DOM elements with Flash-like method chaining (`corkScrew()`, `fadeIn()`, `fadeOut()`, `play()`, `pause()`).
- **Typographic & Display MovieClips**:
  - `TitleText`: Responsive promotional title/headline component with automatic font scaling (`autoSize`) across multiple lines.
  - `CleverText`: Monospace typewriter effect with custom speeds, cursor styling, markdown parsing, and an `active` toggle.
  - `BlingText`: Gleaming metallic / shine sweep text animation.
  - `LightningBolt`: Procedural animated vector lightning effect.
- **Interactive & Game MovieClips**:
  - `Blackjack`: Interactive card game MovieClip with deal animations and hand calculation.
  - `PlayingCards`: Modular card decks and suit/rank rendering.
  - `SpriteMC`: Multi-frame sprite animation system.
  - `fireConfetti`: Built-in celebratory particle effects powered by `canvas-confetti`.
- **Loaders & Overlays**:
  - `NXLoader` & `LoadingMC` (`NXLoading`): Animated loader spinners and character avatars (`CharacterAvatar`).
  - `AdvertOverlay`: Modal promo banner overlay.
  - `TraceMC`: On-stage debug overlay for runtime inspection.
- **Sound System**: Decoupled audio event system with `<SoundWrapper />`, `playSound()`, and `useSound()` hook.
- **Interaction System**: Decoupled keystroke and viewport tap listeners with `useKeyStroke()`, `useTap()`, `<FlashInteraction />`, and normalised viewport coordinates.
- **Strict TypeScript**: Fully typed props, handles, and ActionScript factories with React 18/19 support.

---

## Documentation

Comprehensive guides, component manuals, and API references are located in the [`/docs`](./docs/) directory:

- [**Getting Started**](./docs/getting-started.md): Installation, peer dependencies, and rapid onboarding.
- [**Architecture & Mental Model**](./docs/architecture.md): The 3-layer architecture (Stage, MovieClips, ActionScript) and lifecycle rules.
- [**Stage & Flash Components**](./docs/stage-and-flash.md): In-depth manual for `<Stage />`, `<Flash />`, and `FlashHandle` ref playback controls.
- [**MovieClips Catalog**](./docs/movieclips.md): Complete visual component guide (`TitleText`, `CleverText`, `BlingText`, `CharacterAvatar`, `SpriteMC`, and more).
- [**ActionScript Engine**](./docs/actionscript.md): Writing GSAP timelines, `ActionScriptFactory`, registry lookup, and `asMovieClip`.
- [**Sound System**](./docs/sound-system.md): Decoupled event bus audio architecture, `<SoundWrapper />`, `playSound()`, and `useSound()`.
- [**Interaction System**](./docs/interaction-system.md): Decoupled keystroke and viewport tap listeners, `useKeyStroke()`, `useTap()`, and `<FlashInteraction />`.
- [**Agentic AI Engineering**](./docs/agentic-usage.md): Directives for pointing Antigravity or autonomous coding agents at this package.

---

## Installation

```bash
pnpm add @goldlabelapps/flash gsap
```

Peer dependencies:
- `react` >= 18.0.0
- `react-dom` >= 18.0.0
- `gsap` >= 3.0.0
- `@mui/material` >= 5.0.0 (optional / peer)

---

## Quick Start

### Basic Movie Stage

```tsx
import { Flash } from '@goldlabelapps/flash';

export default function App() {
  return (
    <Flash
      movie="pingpong"
      width={400}
      height={300}
      color="#111827"
      loop
    />
  );
}
```

### Playback Controls & ActionScript Triggers via `ref`

The `FlashHandle` ref interface allows external control of playback and special ActionScript transitions:

```tsx
import { useRef } from 'react';
import { Flash, type FlashHandle } from '@goldlabelapps/flash';

export default function StageController() {
  const flashRef = useRef<FlashHandle>(null);

  return (
    <div>
      <Flash ref={flashRef} movie="logo" width={320} height={240} />

      <div className="controls">
        <button onClick={() => flashRef.current?.play()}>Play</button>
        <button onClick={() => flashRef.current?.pause()}>Pause</button>
        <button onClick={() => flashRef.current?.restart()}>Restart</button>
        <button onClick={() => flashRef.current?.corkScrew('in')}>Corkscrew In</button>
        <button onClick={() => flashRef.current?.corkScrew('out')}>Corkscrew Out</button>
      </div>
    </div>
  );
}
```

---

## ActionScript & MovieClip Helpers

### Corkscrew ActionScript & `asMovieClip`

You can animate any DOM element with the corkscrew effect directly, or wrap elements in an `asMovieClip` instance to enable Flash-style imperative methods:

```tsx
import { useEffect, useRef } from 'react';
import { asMovieClip, corkScrew } from '@goldlabelapps/flash';

export function PromoBanner() {
  const bannerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Option 1: Functional ActionScript caller
    // corkScrew(bannerRef.current, 'in', { duration: 1.5, rotations: 2 });

    // Option 2: Flash MovieClip wrapper
    const mc = asMovieClip(bannerRef.current);
    if (!mc) return;

    // Screw into view
    mc.corkScrew('in', { duration: 1.2 });

    // Fade out later
    const timer = setTimeout(() => {
      mc.fadeOut({ duration: 0.5 });
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div ref={bannerRef} className="promo-banner">
      Special Announcement!
    </div>
  );
}
```

### Custom ActionScript Registration

Register your own GSAP animations in the global ActionScript registry:

```tsx
import { registerActionScript } from '@goldlabelapps/flash';
import { gsap } from 'gsap';

registerActionScript('custom-pulse', ({ target, loop, speed = 1, onComplete }) => {
  const tl = gsap.timeline({ repeat: loop ? -1 : 0, onComplete });
  tl.timeScale(speed);
  tl.to(target, { scale: 1.1, duration: 0.5, yoyo: true, repeat: 1 });
  return tl;
});
```

---

## MovieClips

### `TitleText`

Responsive, auto-sizing typographic headline component designed for stage titles and promotional banners. Scales font size dynamically when text length increases to avoid stage overflow:

```tsx
import { TitleText } from '@goldlabelapps/flash';

export function EventHeader() {
  return (
    <TitleText
      text="CHAMPIONSHIP FINALS 2026"
      color="#f59e0b"
      align="center"
      autoSize // automatically adjusts font size based on text length
    />
  );
}
```

### `CleverText`

Typewriter effect with customisable speed, cursor character, markdown syntax stripping, finish callbacks, and an `active` state:

```tsx
import { useState } from 'react';
import { CleverText } from '@goldlabelapps/flash';

export function TerminalDialog() {
  const [isActive, setIsActive] = useState(true);

  return (
    <div>
      <CleverText
        markdown="Connecting to **Flash Gateway**..."
        speed={35}
        cursor="_"
        active={isActive}
        onFinish={() => console.log('Typing complete!')}
      />
      <button onClick={() => setIsActive(!isActive)}>Toggle</button>
    </div>
  );
}
```

### `BlingText`

Animated sweep/shimmer highlight text for titles, rewards, or badges:

```tsx
import { BlingText } from '@goldlabelapps/flash';

export function HighScore() {
  return (
    <BlingText
      text="NEW HIGH SCORE!"
      fontSize="2.5rem"
      textColor="rgba(255, 215, 0, 0.85)"
      shineColor="#ffffff"
      speed={1.2}
      loop
    />
  );
}
```

### `fireConfetti`

Fires confetti particles across the screen with custom colours and origins:

```tsx
import { fireConfetti } from '@goldlabelapps/flash';

function handleWin() {
  fireConfetti({
    particleCount: 80,
    spread: 60,
    origin: { y: 0.7 },
  });
}
```

---

## Sound System

Decoupled audio architecture allowing components to trigger sounds via standard browser events or direct helper functions:

```tsx
import { SoundWrapper, playSound, useSound } from '@goldlabelapps/flash';

export function GameScene() {
  // Option A: useSound hook
  const { play } = useSound();

  return (
    <SoundWrapper basePath="/audio">
      <button onClick={() => play('click')}>Click Me</button>
      {/* Option B: standalone playSound dispatch */}
      <button onClick={() => playSound('win', { volume: 0.8 })}>Win</button>
    </SoundWrapper>
  );
}
```

---

## Agentic AI Engineering & Antigravity Usage

`@goldlabelapps/flash` is engineered for seamless operation with autonomous coding agents such as Google Antigravity, Claude Code, and Cursor. You can point an AI agent directly at the package or install it into a project, and the agent will know how to construct, animate, and verify custom Flash movies.

### Agentic Boilerplate & Discovery Assets

The repository ships with built-in agent configuration files:

1. **`SKILL.md` (Package Root & Export)**:
   - Exported directly via `package.json` under `"./SKILL.md"`.
   - Injected into agent context upon package inspection, providing immediate mental models, syntax templates, and prop requirements.
2. **Antigravity Skill Bundle (`.agents/skills/flash-movie-creator/`)**:
   - `SKILL.md`: Detailed instructions with activation triggers for creating Flash movies and stages.
   - `examples/`: Copy-pasteable complete reference implementations (`CustomMovieStage.tsx`, `InteractiveGameStage.tsx`, `ActionScriptRegistryMovie.tsx`).
   - `references/`: Modular API guides, MovieClip catalogues, and sound documentation.
3. **Operational Directives (`AGENTS.md`)**:
   - Enforces non-negotiable invariants: Client Component boundaries (`'use client'`), mandatory GSAP timeline cleanups (`tl.kill()`), presentational MovieClip purity, and British English formatting.

### Autonomous Movie Creation Workflow

When instructed to create an animation (e.g. *"Create a 640x360 retro arcade victory Flash movie with sound"*), an autonomous agent follows a 5-step operational protocol:

1. **Stage Definition**: Establishes canvas dimensions, aspect ratio, and background colour using `<Stage />`.
2. **MovieClip Selection**: Selects built-in visual components (`TitleText`, `CleverText`, `BlingText`, `CharacterAvatar`, `SpriteMC`, `fireConfetti`) or crafts bespoke SVG MovieClips.
3. **ActionScript Choreography**: Authors a GSAP timeline factory (`ActionScriptFactory`) or applies `asMovieClip` / `corkScrew` transitions.
4. **Audio & Event Wiring**: Dispatches audio cues via `playSound(slug)` and wraps the scene in `<SoundWrapper />`.
5. **Verification Gate**: Ensures `'use client'` is declared, verifies `tl.kill()` cleans up memory in effect return functions, and compiles with `pnpm test`.

### Mission Prompt Examples

Point Antigravity or any agent at your workspace with prompts like:

```text
Create a bespoke Flash movie at 500x300 using @goldlabelapps/flash:
- Bounded Stage with dark navy background (#0b1120).
- Animate TitleText with "CHAMPIONSHIP VICTORY" in gold (#f59e0b).
- Corkscrew an avatar into view on entrance.
- Trigger confetti and a confirm sound effect upon completion.
```

---

## Project Structure

```text
flash/
├── .agents/                      # Antigravity agentic skill & references
│   └── skills/
│       └── flash-movie-creator/
│           ├── examples/         # Runnable stage & movie examples
│           ├── references/       # Modular API & catalogue references
│           └── SKILL.md          # Primary Antigravity skill definition
├── docs/                         # Full package documentation & manuals
│   ├── README.md                 # Documentation hub & overview
│   ├── getting-started.md        # Installation & setup guide
│   ├── architecture.md           # 3-layer mental model & memory rules
│   ├── stage-and-flash.md        # <Stage /> & <Flash /> manual
│   ├── movieclips.md             # Visual component catalogue
│   ├── actionscript.md           # ActionScript & GSAP timeline engine
│   ├── sound-system.md           # Decoupled audio architecture
│   └── agentic-usage.md          # AI agent creation guide & recipes
├── src/
│   ├── ActionScript/             # GSAP timeline definitions & registry
│   │   ├── corkscrew.ts          # Corkscrew effect & asMovieClip wrapper
│   │   ├── loading.ts
│   │   ├── logo.ts
│   │   ├── pingpong.ts
│   │   ├── sprite.ts
│   │   └── index.ts
│   ├── MovieClips/               # Presentational display components
│   │   ├── AdvertOverlay/        # Promo modal overlay
│   │   ├── Blackjack/            # Blackjack game MovieClip
│   │   ├── BlingText/            # Shimmer text MovieClip
│   │   ├── CleverText/           # Typewriter text MovieClip
│   │   ├── Confetti/             # Confetti particle helper
│   │   ├── FlashMovie/           # FlashMovie shortcode
│   │   ├── Icons/                # Built-in SVG vector icons
│   │   ├── LightningBolt/        # Procedural lightning SVG
│   │   ├── Loading/              # Animated loader & character avatars
│   │   ├── Logo/                 # Logo MovieClip
│   │   ├── NXLoader/             # Minimal spinner MovieClip
│   │   ├── Pingpongball/         # Pingpong ball MovieClip
│   │   ├── PlayingCards/         # Playing card components & deck
│   │   ├── Sprite/               # Sprite artwork & animation
│   │   ├── TitleText/            # Auto-sizing title MovieClip
│   │   └── Trace/                # TraceMC debug HUD
│   ├── Sound/                    # SoundWrapper, playSound & hooks
│   ├── __tests__/                # Type-check and unit test suites
│   ├── Flash.tsx                 # Core Flash component & ref handle
│   ├── Stage.tsx                 # Stage rendering surface
│   ├── types.ts                  # Shared TypeScript definitions
│   └── index.ts                  # Public package exports
├── AGENTS.md                     # Agentic directives & invariants
├── SKILL.md                      # Root skill export for agents
├── README.md
├── package.json
└── tsconfig.json
```

---

## Development

```bash
# Build package
pnpm --filter @goldlabelapps/flash build

# Watch mode during development
pnpm --filter @goldlabelapps/flash dev

# Type check and test
pnpm --filter @goldlabelapps/flash test
```

---

## Architecture Principles

- **Keep MovieClips presentational**: MovieClip components render graphics, DOM elements, or SVGs, avoiding embedded timeline loops where possible.
- **Keep animation in ActionScript**: Timelines, easings, durations, and choreography live in ActionScript factory functions.
- **Keep runtime coordination in Stage / Flash**: The `Flash` stage and ref handles coordinate playback and element bindings.
- **Avoid unnecessary abstractions**: Prefer lightweight functional APIs (`asMovieClip`, `corkScrew`, `playSound`) over heavy class hierarchies.

---

## License

MIT © [Goldlabel Apps](https://goldlabel.pro). See [LICENSE](./LICENSE) for details.
