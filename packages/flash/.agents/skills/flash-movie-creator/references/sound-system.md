# Flash Sound System

The audio subsystem in `@goldlabelapps/flash` uses a decoupled DOM custom event bus (`FLASH_SOUND_EVENT`). This allows deeply nested components and presentational MovieClips to dispatch audio requests without passing callbacks down the component tree or bundling audio element lifecycles inside visual components.

## Mental Model

1. **Audio Dispatcher**: Any component calls `playSound('slug', options)` or `const { play } = useSound()`.
2. **Audio Provider**: `<SoundWrapper />` mounted near the application root captures events, manages audio instances, handles preloading, and plays audio files from `basePath`.

```
[ User Interaction / MovieClip ]
           │
           ▼
     playSound('confirm') ──────> CustomEvent(FLASH_SOUND_EVENT)
                                               │
                                               ▼
                                      <SoundWrapper />
                                               │
                                               ▼
                                         HTMLAudioElement
```

---

## `<SoundWrapper />`

Mount this component above your Flash stages or at your application root:

```tsx
import { SoundWrapper } from '@goldlabelapps/flash';

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <SoundWrapper
      basePath="/mp3"     // Base directory for audio files
      preload={true}      // Pre-instantiate audio elements on mount
      volume={0.8}        // Global default volume (0 to 1)
      muted={false}       // Global mute toggle
    >
      {children}
    </SoundWrapper>
  );
}
```

Props:
- `basePath`: string (default: `'/mp3'`)
- `preload`: boolean (default: `true`)
- `volume`: number (default: `1`)
- `muted`: boolean (default: `false`)
- `manifest`: Record<string, string> (optional custom mapping of slugs to filenames)
- `children`: ReactNode

---

## Triggering Sounds

### 1. Functional Dispatcher (`playSound`)
Use `playSound` anywhere in event listeners, callbacks, or ActionScript completion hooks:

```ts
import { playSound } from '@goldlabelapps/flash';

playSound('confirm', { volume: 0.9 });
playSound('error');
```

### 2. React Hook (`useSound`)
Use `useSound` inside React components:

```tsx
import { useSound } from '@goldlabelapps/flash';

export function SoundButton() {
  const { play } = useSound();

  return (
    <button onClick={() => play('button-click')}>
      Click Me
    </button>
  );
}
```

---

## Built-in Sound Slugs

Standard slugs provided by `BuiltinSoundSlug`:
- `'button-click'` (e.g. `button-click.mp3`)
- `'confirm'` (e.g. `confirm.mp3`)
- `'error'` (e.g. `error.mp3`)
- `'hover'` (e.g. `hover.mp3`)
- `'notification'` (e.g. `notification.mp3`)
- `'toggle'` (e.g. `toggle.mp3`)

You can also pass any custom string slug as long as the corresponding `.mp3` file exists in `basePath` or is registered in the `manifest` prop on `<SoundWrapper />`.
