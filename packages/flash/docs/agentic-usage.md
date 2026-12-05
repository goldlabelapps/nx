# Agentic AI Engineering & Antigravity Usage

This manual details how autonomous coding agents, specifically Google Antigravity, Claude Code, and Cursor, can be pointed at `@goldlabelapps/flash` to author, modify, and verify interactive Flash movies.

## Pointing Antigravity at the Package

When you point Google Antigravity or any agent at `@goldlabelapps/flash`, the agent automatically discovers the package capabilities through built-in agentic configurations:

1. **Root `SKILL.md` & NPM Exports**:
   - The root `SKILL.md` is exported under `./SKILL.md` in `package.json`.
   - Any agent inspecting the package index immediately discovers the mental model, API exports, and quick recipes.

2. **Antigravity Customization Directory (`.agents/skills/flash-movie-creator/`)**:
   - Contains the primary skill definition `SKILL.md` with descriptive YAML frontmatter.
   - Includes runnable `examples/` (`CustomMovieStage.tsx`, `InteractiveGameStage.tsx`, `ActionScriptRegistryMovie.tsx`).
   - Includes modular `references/` (`api-reference.md`, `movieclip-catalog.md`, `sound-system.md`).

3. **Workspace Directives (`AGENTS.md`)**:
   - Enforces lifecycle invariants: mandatory `'use client'` headers, GSAP timeline cleanup (`tl.kill()`), presentational MovieClip separation, and British English formatting.

---

## The Autonomous Movie Creation Workflow

When an agent receives an instruction such as:
> *"Create a 500x300 retro arcade victory Flash movie with sound effects."*

The agent executes the following five-phase sequence:

### Phase 1: Viewport & Stage Definition
The agent evaluates dimensions, colours, and aspect ratio:
```tsx
<Stage width={500} height={300} color="#0d1117">
  {/* Content */}
</Stage>
```

### Phase 2: MovieClip Selection or Generation
The agent selects from existing visual MovieClips (`TitleText`, `CleverText`, `BlingText`, `CharacterAvatar`, `SpriteMC`, `fireConfetti`) or authors a new presentational component:
```tsx
// Pure presentational component with no infinite GSAP loops
export function TrophyClip({ color = '#fbbf24' }: { color?: string }) {
  return (
    <svg width={80} height={80} viewBox="0 0 24 24" fill={color}>
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </svg>
  );
}
```

### Phase 3: ActionScript Construction
The agent authors the GSAP choreography inside an `ActionScriptFactory` or local `useEffect`:
```tsx
const tl = gsap.timeline({ repeat: -1 });
tl.fromTo(trophyRef.current, { scale: 0.8, y: 0 }, { scale: 1.1, y: -10, duration: 0.6, yoyo: true, repeat: 1, ease: 'sine.inOut' });
```

### Phase 4: Stage Assembly & Sound Wiring
The agent connects user interactions to `playSound` and places `<SoundWrapper />` around the tree:
```tsx
playSound('confirm', { volume: 0.9 });
fireConfetti({ particleCount: 80, spread: 60 });
```

### Phase 5: Verification & Safety Gate
The agent validates the deliverable against technical invariants:
- **Client Boundary Check**: Verifies `'use client'` is present.
- **GSAP Memory Check**: Verifies `tl.kill()` is present in effect cleanups.
- **No Children on `<Flash />`**: Ensures bespoke child layouts use `<Stage>`, not `<Flash />`.
- **Targeted Compilation**: Executes `pnpm test` (`tsc --noEmit`) to verify zero type regressions.

---

## Recommended Prompts for Mission Commanders

You can instruct Antigravity or any agent with high-level directives:

```text
Create a retro arcade intro Flash movie at 640x360 with @goldlabelapps/flash:
- Use TitleText for "SPACE INVADERS 2026" in neon green (#22c55e).
- Use CleverText to type out "Mission starting in 3, 2, 1...".
- Animate an avatar with corkScrew on entrance.
- Play button-click sound on start.
```

The agent will consult `.agents/skills/flash-movie-creator/` and produce the complete component implementation.
