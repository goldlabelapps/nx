# Sound System

The audio architecture in `@goldlabelapps/flash` provides decoupled sound effects driven by browser custom events.

## Why a Decoupled Audio Event Bus?

Traditional audio in component libraries often ties `<audio>` elements directly to UI components. This creates tight coupling, complicates testing, and causes multiple duplicate audio elements to mount.

`@goldlabelapps/flash` inverts this pattern:
1. Presentational components and ActionScripts broadcast sound events via `playSound(slug)`.
2. A single `<SoundWrapper />` mounted near the root captures these events, resolves file paths, preloads buffers, and manages playback channels.

```
┌─────────────────────────────────┐
│ Presentational Component        │
│ playSound('confirm')            │
└────────────────┬────────────────┘
                 │
                 ▼ CustomEvent('flash:sound')
┌─────────────────────────────────┐
│ <SoundWrapper basePath="/mp3">  │
│ Resolves /mp3/confirm.mp3       │
│ Dispatches to HTMLAudioElement  │
└─────────────────────────────────┘
```

---

## `<SoundWrapper />`

Mount `<SoundWrapper />` around your Flash components or at the top of your layout:

```tsx
import { SoundWrapper } from '@goldlabelapps/flash';

export function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <SoundWrapper
      basePath="/audio"
      volume={0.7}
      preload={true}
    >
      {children}
    </SoundWrapper>
  );
}
```

### Props

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `basePath` | `string` | `'/mp3'` | Base directory path where audio files are located. |
| `preload` | `boolean` | `true` | Pre-instantiates HTMLAudioElement instances on mount. |
| `volume` | `number` | `1` | Global volume multiplier (0.0 to 1.0). |
| `muted` | `boolean` | `false` | Mutes all audio output when true. |
| `manifest` | `Record<string, string>` | `undefined` | Custom mapping of slug names to specific file paths. |
| `children` | `ReactNode` | (required) | Child components. |

---

## Triggering Sounds

### Option 1: Standalone Function (`playSound`)
Use `playSound` inside event handlers, timeline callbacks, or state transitions:

```ts
import { playSound } from '@goldlabelapps/flash';

// Basic trigger
playSound('button-click');

// Trigger with volume and callback
playSound('confirm', {
  volume: 0.9,
  onEnded: () => console.log('Sound playback finished'),
});
```

### Option 2: React Hook (`useSound`)
Use `useSound` in functional React components:

```tsx
import { useSound } from '@goldlabelapps/flash';

export function MuteToggleButton() {
  const { play } = useSound();

  return (
    <button onClick={() => play('toggle')}>
      Toggle Setting
    </button>
  );
}
```

---

## Built-in Sound Slugs

Standard sounds recognized by `BuiltinSoundSlug`:

| Slug | Filename | Typical Usage |
| :--- | :--- | :--- |
| `'button-click'` | `button-click.mp3` | Button presses and tab navigation |
| `'confirm'` | `confirm.mp3` | Form submission, success milestones |
| `'error'` | `error.mp3` | Form validation failures, warning prompts |
| `'hover'` | `hover.mp3` | Subtle navigation hover triggers |
| `'notification'` | `notification.mp3` | Toast alerts, real-time event updates |
| `'toggle'` | `toggle.mp3` | Checkbox, switch, or modal toggles |

Any custom slug string is supported as long as a matching file exists in `basePath` or is declared in `manifest`.
