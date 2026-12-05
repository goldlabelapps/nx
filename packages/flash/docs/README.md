# @goldlabelapps/flash Documentation

Welcome to the comprehensive documentation for `@goldlabelapps/flash`, a lightweight React and TypeScript library bringing the classic Macromedia / Adobe Flash authoring paradigm into modern React and GSAP.

## Table of Contents

| Document | Description |
| :--- | :--- |
| [Getting Started](./getting-started.md) | Installation, peer dependencies, and rapid onboarding guide. |
| [Architecture & Mental Model](./architecture.md) | The 3-layer architecture (Stage, MovieClips, ActionScript), React 18/19 compatibility, and GSAP lifecycle hygiene. |
| [Stage & Flash Components](./stage-and-flash.md) | Detailed usage instructions for `<Stage />`, `<Flash />`, `FlashMovieShortcode`, and imperative `FlashHandle` playback controls. |
| [MovieClips Catalog](./movieclips.md) | Complete reference for all visual display objects: `TitleText`, `CleverText`, `BlingText`, `CharacterAvatar`, `SpriteMC`, `Blackjack`, and more. |
| [ActionScript Engine](./actionscript.md) | How to write GSAP timelines, register custom ActionScripts, and use the `asMovieClip` DOM wrapper. |
| [Sound System](./sound-system.md) | Decoupled event bus audio architecture, `<SoundWrapper />`, `playSound()`, and `useSound()`. |
| [Interaction System](./interaction-system.md) | Decoupled keystroke and viewport tap listeners, `useKeyStroke()`, `useTap()`, and `<FlashInteraction />`. |
| [Agentic AI Engineering](./agentic-usage.md) | Directives and workflows for pointing Antigravity or autonomous coding agents at this package to create Flash movies. |

---

## The 3-Layer Flash Mental Model

`@goldlabelapps/flash` cleanly separates presentation, animation choreography, and viewport containment:

1. **Stage (`<Stage />` / `<Flash />`)**: The canvas surface. Defines boundaries, background colours, aspect ratios, and clipping.
2. **MovieClips**: Presentational visual components. Render SVG, DOM elements, or typographic animations without baking in infinite timeline loops.
3. **ActionScript**: The animation engine. Pure GSAP timeline factories that coordinate easing, tweens, sequences, and playhead states.

```
┌──────────────────────────────────────────────────────────┐
│ STAGE (<Stage /> or <Flash />)                           │
│ Bounded viewport, dimensions, background colour          │
│                                                          │
│   ┌──────────────────────────────────────────────────┐   │
│   │ MOVIECLIPS (Visual Layer)                        │   │
│   │ Presentational DOM, SVG, Typography              │   │
│   └──────────────────────────────────────────────────┘   │
│                            │                             │
│                            ▼                             │
│   ┌──────────────────────────────────────────────────┐   │
│   │ ACTIONSCRIPT (Animation Layer)                   │   │
│   │ GSAP Timelines, Choreography, Easing             │   │
│   └──────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────┘
```

---

## Fast Start

```tsx
import { Flash } from '@goldlabelapps/flash';

export function BannerMovie() {
  return (
    <Flash
      movie="pingpong"
      width={400}
      height={300}
      color="#111827"
      loop
      autoPlay
    />
  );
}
```
