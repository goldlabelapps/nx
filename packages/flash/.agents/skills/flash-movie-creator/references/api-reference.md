# Flash API Reference

A detailed reference of core components, interfaces, and helpers provided by `@goldlabelapps/flash`.

## Core Components

### `<Stage />`
The primary rendering surface for custom compositions.

```tsx
import { Stage } from '@goldlabelapps/flash';

<Stage
  width="100%"         // CSS width or numeric pixels
  height={300}         // CSS height or numeric pixels
  color="#111827"      // Background stage colour
  className="my-stage" // Optional CSS class name
  style={{ ... }}      // Optional inline styles
>
  {/* Child MovieClips and DOM elements */}
</Stage>
```

### `<Flash />`
Pre-packaged stage + MovieClip + ActionScript runner with ref playback controls.

```tsx
import { Flash, type FlashHandle } from '@goldlabelapps/flash';

<Flash
  ref={flashRef}       // React ref typed to FlashHandle
  movie="pingpong"     // MovieName: 'logo' | 'pingpong' | 'nx' | 'loading' | 'sprite' | 'blackjack'
  width={400}          // Stage width
  height={300}         // Stage height
  color="#000000"      // Background colour
  loop={true}          // Continuous loop
  autoPlay={true}      // Start playback automatically on mount
  debug={false}        // Render TraceMC overlay
/>
```

### `FlashHandle` Interface
Methods exposed on `<Flash ref={flashRef} />`:

| Method | Return | Description |
| :--- | :--- | :--- |
| `play()` | `void` | Resumes timeline playback from current playhead. |
| `pause()` | `void` | Pauses timeline playback at current playhead. |
| `restart()` | `void` | Seeks timeline to position 0 and plays. |
| `corkScrew(direction?, options?)` | `gsap.core.Timeline \| null` | Kills current timeline and executes a 3D corkscrew spin transition. |
| `corkscrew(direction?, options?)` | `gsap.core.Timeline \| null` | Lowercase alias for `corkScrew`. |

---

## ActionScript & DOM Helpers

### `registerActionScript(name, factory)`
Registers an ActionScript timeline factory in the global registry:

```ts
import { registerActionScript, type ActionScriptOptions } from '@goldlabelapps/flash';
import { gsap } from 'gsap';

registerActionScript('custom-anim', (options: ActionScriptOptions) => {
  const { target, loop = false, onComplete, speed = 1 } = options;
  const tl = gsap.timeline({ repeat: loop ? -1 : 0, onComplete });
  tl.timeScale(speed);
  tl.to(target, { rotation: 360, duration: 1 });
  return tl;
});
```

### `getActionScript(name)`
Retrieves a registered ActionScript factory by name:

```ts
import { getActionScript } from '@goldlabelapps/flash';

const factory = getActionScript('pingpong');
```

### `asMovieClip(element)`
Wraps an HTML element with Flash-style imperative manipulation methods:

```ts
import { asMovieClip } from '@goldlabelapps/flash';

const mc = asMovieClip(domElement);

mc?.corkScrew('in', { duration: 1.2, rotations: 2 });
mc?.fadeIn({ duration: 0.4 });
mc?.fadeOut({ duration: 0.3 });
mc?.play();
mc?.pause();
```

### `corkScrew(element, direction, options)`
Functional trigger for corkscrew transitions:

```ts
import { corkScrew } from '@goldlabelapps/flash';

corkScrew(element, 'in', {
  duration: 1.5,
  rotations: 3,
  onComplete: () => console.log('Corkscrew complete'),
});
```

---

## TypeScript Definitions

```ts
export type ActionScriptFactory = (options: ActionScriptOptions) => gsap.core.Timeline;

export interface ActionScriptOptions {
  target: HTMLElement;
  loop?: boolean;
  onComplete?: () => void;
  speed?: number;
}

export type BuiltinMovie =
  | 'logo'
  | 'pingpong'
  | 'nx'
  | 'loading'
  | 'sprite'
  | 'sprite-demo'
  | 'NXLoading'
  | 'playing-cards'
  | 'blackjack'
  | 'corkscrew';

export type MovieName = BuiltinMovie | (string & {});
```
