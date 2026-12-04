# Agent Directives: @goldlabelapps/flash

This document establishes operational directives and development invariants for AI agents (including Google Antigravity, Claude Code, and Cursor) authoring or modifying Flash movies using `@goldlabelapps/flash`.

## Core Invariants

1. **Client Component Boundary**:
   - Always declare `'use client';` at the top of any file consuming `@goldlabelapps/flash` components, hooks (`useSound`), or GSAP timeline controllers.
   - Never attempt to render `<Flash />`, `<Stage />`, or custom ActionScript timelines in React Server Components.

2. **Strict Separation of Concerns (The 3-Layer Model)**:
   - **Stage (`<Stage />` / `<Flash />`)**: The bounded viewport container handling layout dimensions, background colour, and clipping.
   - **MovieClips**: Purely presentational React components rendering markup, SVG graphics, or typography. Never embed infinite GSAP timeline loops inside presentational MovieClip components.
   - **ActionScript**: Dedicated GSAP timeline factory functions (`ActionScriptFactory`) that govern motion, easing, sequencing, and timeline lifecycle.

3. **GSAP Memory & Lifecycle Discipline**:
   - Every GSAP timeline instantiated in a custom component must be created inside `useEffect` or `useLayoutEffect`.
   - The effect cleanup function must invoke `tl.kill()` and optionally clear modified transforms to prevent memory leaks and zombie animation ticks.

4. **Component Composition vs Out-of-the-Box `<Flash />`**:
   - Use `<Flash movie="slug" />` strictly for pre-registered movie configurations.
   - `<Flash />` does not render `children`.
   - When authoring a bespoke movie layout with custom MovieClips, always use `<Stage>` as the root container and nest your MovieClips inside.

5. **Audio Event Decoupling**:
   - Sound triggers must dispatch through `playSound(slug, options)` or the `useSound()` hook.
   - Mount `<SoundWrapper />` at an ancestor level to catch events and handle audio playback.
   - Never couple audio element loading directly into individual visual MovieClips.

6. **Writing Voice & Code Comments**:
   - Use British English exclusively for code comments, documentation, and user-facing copy (e.g. *colour*, *optimised*, *customise*).
   - Never use em-dashes. Use full stops, colons, or commas.
