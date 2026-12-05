# Architecture & Mental Model

Understand the architectural philosophy, lifecycle invariants, and memory management principles powering `@goldlabelapps/flash`.

## The Three-Layer Flash Paradigm

Classic Flash authoring united three separate concepts:
1. The **Stage** (where items are positioned and rendered).
2. The **Library / MovieClips** (graphic symbols, sprites, and vector containers).
3. **ActionScript** (code that animates symbols along keyframes and manages state).

`@goldlabelapps/flash` maps this exact mental model directly to modern React and GSAP:

```
┌─────────────────────────────────────────────────────────────────┐
│ 1. STAGE LAYER                                                  │
│    <Stage width={...} height={...} color={...}>                 │
│    - Bounded rendering surface                                  │
│    - Clips overflow, sets aspect ratios and backdrops           │
│    - Serves as the coordinate coordinate origin                 │
│                                                                 │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │ 2. MOVIECLIP LAYER                                        │  │
│  │    <TitleText />, <CharacterAvatar />, Custom SVG         │  │
│  │    - Pure presentational React components                 │  │
│  │    - Renders DOM nodes, vectors, canvas, typography       │  │
│  │    - Contains NO infinite GSAP timeline loops             │  │
│  └───────────────────────────────────────────────────────────┘  │
│                               │                                 │
│                               ▼                                 │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │ 3. ACTIONSCRIPT LAYER                                     │  │
│  │    ActionScriptFactory, asMovieClip(), corkScrew()        │  │
│  │    - Pure GSAP animation choreographies                  │  │
│  │    - Drives coordinates, rotations, easings, keyframes    │  │
│  │    - Decoupled from JSX markup                            │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Architectural Invariants

### 1. MovieClips are Purely Presentational
Never embed continuous GSAP animation loops directly inside MovieClip components. A MovieClip should render markup, handle local props (e.g. `size`, `color`, `text`), and remain inert until an ActionScript timeline manipulates its DOM node.

**Anti-Pattern:**
```tsx
// DO NOT DO THIS inside a MovieClip:
export function BadMovieClip() {
  const ref = useRef(null);
  useEffect(() => {
    // Bad: Infinite animation embedded directly in presentational clip
    gsap.to(ref.current, { rotation: 360, repeat: -1 });
  }, []);
  return <div ref={ref}>Bad</div>;
}
```

**Recommended Pattern:**
```tsx
// Pure presentational MovieClip
export function CleanMovieClip({ label }: { label: string }) {
  return <div className="badge">{label}</div>;
}

// Choreographed externally via ActionScript
registerActionScript('spin-badge', ({ target, loop }) => {
  return gsap.timeline({ repeat: loop ? -1 : 0 }).to(target, { rotation: 360, duration: 2 });
});
```

---

### 2. GSAP Lifecycle & Memory Discipline
GSAP timelines attach animation frames to the browser tick cycle. Failing to clean up active timelines causes memory leaks, detached DOM retainment, and ghost animation frames.

Whenever you instantiate a GSAP timeline in a custom component:
1. Construct the timeline inside `useEffect`.
2. Return a cleanup function that calls `tl.kill()`.
3. Clear transforms on unmount with `gsap.set(target, { clearProps: 'transform,opacity' })`.

```tsx
useEffect(() => {
  const target = targetRef.current;
  if (!target) return;

  const tl = gsap.timeline();
  tl.to(target, { x: 100, duration: 1 });

  return () => {
    tl.kill();
    gsap.set(target, { clearProps: 'transform,opacity' });
  };
}, []);
```

---

### 3. Decoupled Audio Event Bus
Interactive scenes require audio feedback (clicks, victory chimes, transitions). Instead of coupling audio DOM elements to visual MovieClips or passing callbacks through deep component hierarchies, `@goldlabelapps/flash` uses a custom event bus:

- The presentational component calls `playSound('button-click')`.
- A `<SoundWrapper />` mounted near the application root captures the event and manages HTMLAudioElement instances.

This ensures zero sound overhead when testing components in isolation or running in headless test environments.
