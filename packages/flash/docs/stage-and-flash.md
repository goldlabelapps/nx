# Stage & Flash Components

Detailed manual for `<Stage />`, `<Flash />`, `FlashMovieShortcode`, and the imperative `FlashHandle` ref controller.

## `<Stage />`

`<Stage />` provides the bounded display surface for bespoke Flash movies. It manages dimensions, background colours, overflow containment, and provides the coordinate container for children.

### Import

```tsx
import { Stage, type StageProps } from '@goldlabelapps/flash';
```

### Props

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `width` | `string \| number` | `'100%'` | Width of the stage canvas. Supports pixel numbers or CSS units (e.g. `400`, `'100vw'`). |
| `height` | `string \| number` | `'100%'` | Height of the stage canvas. Supports pixel numbers or CSS units. |
| `color` | `string` | `'transparent'` | Background colour of the stage canvas. |
| `children` | `ReactNode` | `undefined` | Child MovieClips and DOM elements rendered within the stage. |
| `className` | `string` | `undefined` | Optional CSS class name for the wrapper element. |
| `style` | `CSSProperties` | `undefined` | Custom inline styles merged onto the outer wrapper. |

### Usage Example

```tsx
import { Stage, TitleText, CharacterAvatar } from '@goldlabelapps/flash';

export function GameLobbyStage() {
  return (
    <Stage width={600} height={350} color="#090d16">
      <div style={{ padding: 24, textAlign: 'center' }}>
        <TitleText text="ARCADE SHOWDOWN" color="#f59e0b" autoSize />
        <div style={{ display: 'flex', justifyContent: 'center', gap: 16, marginTop: 32 }}>
          <CharacterAvatar character="dapper" size={80} />
          <CharacterAvatar character="punk" size={80} />
          <CharacterAvatar character="rocker" size={80} />
        </div>
      </div>
    </Stage>
  );
}
```

---

## `<Flash />`

`<Flash />` is an all-in-one stage runner that automatically pairs a built-in MovieClip with its corresponding ActionScript timeline, exposing imperative playback controls via a React ref (`FlashHandle`).

### Import

```tsx
import { Flash, type FlashProps, type FlashHandle } from '@goldlabelapps/flash';
```

### Props

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `movie` | `MovieName` | (required) | Name of the registered movie to render (e.g. `'logo'`, `'pingpong'`, `'loading'`, `'sprite'`, `'blackjack'`). |
| `width` | `string \| number` | `'100%'` | Viewport width constraint. |
| `height` | `string \| number` | `'100%'` | Viewport height constraint. |
| `color` | `string` | `'transparent'` | Background fill colour. |
| `loop` | `boolean` | `false` | Whether the ActionScript timeline loops infinitely. |
| `autoPlay` | `boolean` | `true` | Whether animation begins playing automatically on mount. |
| `debug` | `boolean` | `false` | Renders the on-stage `TraceMC` debug HUD overlay. |
| `className` | `string` | `undefined` | Optional container CSS class name. |
| `style` | `CSSProperties` | `undefined` | Optional container inline styles. |

> **Important**: `<Flash />` is designed as a standalone movie runner and does NOT accept `children`. For custom layouts with custom children, use `<Stage />`.

---

## `FlashHandle` Ref Controls

When you attach a React ref to `<Flash ref={flashRef} />`, it implements the `FlashHandle` interface:

```ts
export interface FlashHandle {
  play: () => void;
  pause: () => void;
  restart: () => void;
  corkScrew?: (
    direction?: 'in' | 'out',
    options?: Omit<CorkScrewOptions, 'target' | 'direction'>
  ) => gsap.core.Timeline | null;
  corkscrew?: (
    direction?: 'in' | 'out',
    options?: Omit<CorkScrewOptions, 'target' | 'direction'>
  ) => gsap.core.Timeline | null;
}
```

### Complete Controller Recipe

```tsx
import { useRef } from 'react';
import { Flash, type FlashHandle } from '@goldlabelapps/flash';

export function MovieDashboard() {
  const movieRef = useRef<FlashHandle>(null);

  return (
    <div>
      <Flash
        ref={movieRef}
        movie="pingpong"
        width={480}
        height={320}
        color="#111827"
        loop
        autoPlay={false}
      />

      <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
        <button onClick={() => movieRef.current?.play()}>Play</button>
        <button onClick={() => movieRef.current?.pause()}>Pause</button>
        <button onClick={() => movieRef.current?.restart()}>Restart</button>
        <button onClick={() => movieRef.current?.corkScrew('in')}>Corkscrew In</button>
        <button onClick={() => movieRef.current?.corkScrew('out')}>Corkscrew Out</button>
      </div>
    </div>
  );
}
```

---

## `<FlashMovieShortcode />`

`<FlashMovieShortcode />` (aliased as `FlashMovie`) is an embeddable wrapper component designed for Markdown renderers, CMS content blocks, and shortcodes.

```tsx
import { FlashMovie } from '@goldlabelapps/flash';

// Embed directly in JSX or CMS template:
<FlashMovie
  movie="logo"
  width="100%"
  height={180}
  border={true}
  loop={true}
  autoPlay={true}
/>
```
