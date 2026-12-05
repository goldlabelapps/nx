---
name: flash-movie-creator
description: Author interactive React + GSAP animations, custom stages, MovieClips, ActionScript timelines, and audio effects using @goldlabelapps/flash. Use whenever asked to create a Flash movie, build animated banners, compose stage scenes, or animate UI components with the Flash programming model.
---

# Flash Movie Creator Skill

Use this skill to compose interactive Flash movies, stages, MovieClips, and ActionScript timelines with `@goldlabelapps/flash`.

## When to Activate This Skill

Activate this skill when:
- Creating a new Flash movie or animated stage in a React / Next.js application.
- Building custom presentational MovieClips or typographic displays.
- Authoring and registering custom ActionScript GSAP timelines.
- Wiring playback controls (`play`, `pause`, `restart`, `corkScrew`) via `FlashHandle` or `asMovieClip`.
- Adding decoupled audio sound effects using `<SoundWrapper />` and `playSound()`.

## Architectural Blueprint (The 3-Layer Model)

```
┌──────────────────────────────────────────────────────────┐
│ 1. STAGE (<Stage /> or <Flash />)                        │
│    Bounded viewport, dimensions, background colour       │
│                                                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │ 2. MOVIECLIPS (Visual Components)                  │  │
│  │    Pure presentational DOM / SVG / Canvas / text   │  │
│  │    (TitleText, CleverText, SpriteMC, Custom SVG)   │  │
│  └────────────────────────────────────────────────────┘  │
│                            │                             │
│                            ▼                             │
│  ┌────────────────────────────────────────────────────┐  │
│  │ 3. ACTIONSCRIPT (GSAP Timeline Engine)             │  │
│  │    Choreography, easings, tweens, playhead control │  │
│  │    (ActionScriptFactory, asMovieClip, corkScrew)   │  │
│  └────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────┘
```

## Step-by-Step Movie Creation Protocol

Follow this 5-step sequence when asked to build a Flash movie:

### Step 1: Identify Stage Requirements
Determine stage dimensions, aspect ratio, background colour, and whether the movie runs autonomously or requires interactive user controls:
- **Preset Built-in Movie**: If using existing assets (`pingpong`, `logo`, `loading`, `sprite`, `blackjack`), use `<Flash movie="slug" />`.
- **Bespoke Movie**: If composing custom visual layers or text, use `<Stage width={...} height={...} color={...}>` with child components.

### Step 2: Assemble or Author MovieClips
Pick from standard MovieClips or author bespoke visual components:
- **Headlines & Text**: `<TitleText text="..." autoSize />`, `<CleverText markdown="..." speed={30} />`, `<BlingText text="..." />`.
- **Avatars & Loaders**: `<CharacterAvatar character="biker" size={80} />`, `<NXLoader />`, `<LoadingMC />`.
- **Graphics & Sprites**: `<Logo />`, `<Pingpongball />`, `<LightningBolt />`, `<SpriteMC />`, `<PlayingCards.CardSingle />`.
- **Particles & Overlays**: `fireConfetti()`, `<AdvertOverlay />`, `<TraceMC />`.
- **Custom MovieClips**: Author standard React components rendering SVG or HTML elements. Keep them purely visual without embedded infinite GSAP loops.

### Step 3: Author ActionScript Choreography
Define motion using GSAP timelines via one of two patterns:

**Pattern A: Global ActionScript Registration (Reusable)**
```tsx
import { registerActionScript } from '@goldlabelapps/flash';
import { gsap } from 'gsap';

registerActionScript('arcade-intro', ({ target, loop = false, speed = 1, onComplete }) => {
  const tl = gsap.timeline({ repeat: loop ? -1 : 0, onComplete });
  tl.timeScale(speed);
  tl.fromTo(target, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.8, ease: 'back.out(1.7)' });
  tl.to(target, { y: -10, duration: 0.4, yoyo: true, repeat: 3, ease: 'sine.inOut' });
  return tl;
});
```

**Pattern B: Local Component Effect with `asMovieClip` or Raw GSAP**
```tsx
import { useEffect, useRef } from 'react';
import { asMovieClip } from '@goldlabelapps/flash';

const mcRef = useRef<HTMLDivElement>(null);

useEffect(() => {
  const mc = asMovieClip(mcRef.current);
  if (!mc) return;

  mc.corkScrew('in', { duration: 1 });
  return () => {
    // Cleanup if necessary
  };
}, []);
```

### Step 4: Integrate Audio & Sound Events
Wrap your interactive scene or application subtree with `<SoundWrapper />`:
```tsx
import { SoundWrapper, playSound, useSound } from '@goldlabelapps/flash';

// Trigger sound in response to user actions or timeline milestones
playSound('confirm', { volume: 0.8 });

// Or inside React components via hook:
const { play } = useSound();
play('button-click');
```

Built-in sound slugs: `'button-click'`, `'confirm'`, `'error'`, `'hover'`, `'notification'`, `'toggle'`.

### Step 5: Verification & Safety Checklist
Before concluding, verify:
1. File starts with `'use client';` if placed inside a Next.js App Router tree.
2. Every custom GSAP timeline invokes `tl.kill()` inside `useEffect` cleanup.
3. `<Flash />` is never given `children`; custom layouts use `<Stage>`.
4. Run targeted type check: `pnpm test` or `pnpm exec tsc --noEmit`.

## Reference Materials

- [API Reference](./references/api-reference.md)
- [MovieClips Catalog](./references/movieclip-catalog.md)
- [Sound System Reference](./references/sound-system.md)
- [Custom Movie Stage Example](./examples/CustomMovieStage.tsx)
- [Interactive Game Stage Example](./examples/InteractiveGameStage.tsx)
- [ActionScript Registry Movie Example](./examples/ActionScriptRegistryMovie.tsx)
