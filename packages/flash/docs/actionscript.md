# ActionScript Timeline Engine

The ActionScript subsystem in `@goldlabelapps/flash` provides timeline choreographies powered by GSAP.

## The ActionScript Mental Model

In classic Flash, ActionScript attached to frames and MovieClips to govern movement and transitions. In `@goldlabelapps/flash`, an **ActionScript** is a pure JavaScript factory function conforming to `ActionScriptFactory`:

```ts
export type ActionScriptFactory = (options: ActionScriptOptions) => gsap.core.Timeline;

export interface ActionScriptOptions {
  target: HTMLElement;
  loop?: boolean;
  onComplete?: () => void;
  speed?: number;
}
```

The factory receives the DOM `target` representing the MovieClip, builds a GSAP timeline, sets loop behaviour, scales playback speed, and returns the active `Timeline`.

---

## Authoring and Registering Custom ActionScripts

You can add custom animations to the global registry using `registerActionScript`:

```tsx
import { registerActionScript } from '@goldlabelapps/flash';
import { gsap } from 'gsap';

registerActionScript('pulsing-badge', ({ target, loop = false, speed = 1, onComplete }) => {
  const tl = gsap.timeline({ repeat: loop ? -1 : 0, onComplete });
  tl.timeScale(speed);

  tl.fromTo(
    target,
    { scale: 0.9, opacity: 0.8 },
    { scale: 1.1, opacity: 1, duration: 0.5, yoyo: true, repeat: 1, ease: 'power1.inOut' }
  );

  return tl;
});
```

Once registered, you can retrieve it via `getActionScript('pulsing-badge')` or use it directly in `<Flash movie="pulsing-badge" />`.

---

## Built-in ActionScripts

The package includes pre-registered ActionScripts:

| Name | Key Behaviour |
| :--- | :--- |
| `pingpong` | Bounces the target pingpong ball horizontally and vertically with elastic easing. |
| `logo` | Rotates and scales the brand mark with glowing opacity shifts. |
| `loading` / `NXLoading` | Cycles avatars through sequential opacity shifts and rotational spinners. |
| `sprite` / `sprite-demo` | Shifts sprite background positions to simulate 8-directional walking cycles. |
| `blackjack` | Animates playing card deals from the shoe to the table. |
| `corkscrew` | Performs 3D rotational spiral entrances and exits. |

---

## The `asMovieClip` DOM Wrapper

When working directly with React refs or standard HTML elements, `asMovieClip` wraps the DOM node with Flash-like imperative helper methods:

```tsx
import { useEffect, useRef } from 'react';
import { asMovieClip } from '@goldlabelapps/flash';

export function BannerClip() {
  const elementRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mc = asMovieClip(elementRef.current);
    if (!mc) return;

    // Execute 3D corkscrew entrance
    mc.corkScrew('in', { duration: 1.2, rotations: 2 });

    // Fade out after 4 seconds
    const timer = setTimeout(() => {
      mc.fadeOut({ duration: 0.4 });
    }, 4000);

    return () => clearTimeout(timer);
  }, []);

  return <div ref={elementRef} className="banner">SPECIAL NOTICE</div>;
}
```

### Methods on `MovieClipInstance`

| Method | Signature | Description |
| :--- | :--- | :--- |
| `corkScrew` | `(direction?, options?) => Timeline` | Rotates and scales the element into or out of view. |
| `fadeIn` | `(options?: FadeOptions) => Timeline` | Tweens opacity from current value to 1. |
| `fadeOut` | `(options?: FadeOptions) => Timeline` | Tweens opacity from current value to 0. |
| `play` | `() => void` | Resumes element animation timeline. |
| `pause` | `() => void` | Pauses element animation timeline. |

---

## The `corkScrew` Transition Helper

For quick transitions without wrapping elements:

```tsx
import { corkScrew } from '@goldlabelapps/flash';

corkScrew(domNode, 'in', {
  duration: 1.2,
  rotations: 3,
  ease: 'back.out(1.7)',
  onComplete: () => {
    console.log('Entrance completed');
  },
});
```
