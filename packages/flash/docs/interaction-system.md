# Interaction System

The interaction architecture in `@goldlabelapps/flash` provides decoupled key stroke and viewport tap listeners driven by browser custom events.

## Why a Decoupled Interaction Bus?

In interactive canvas, Stage, and Game UI applications, binding keyboard shortcuts and viewport tap/click listeners directly inside deeply nested components leads to listener leaks, duplicated event handlers, and fragile testing setups.

`@goldlabelapps/flash` provides a unified interaction bus inspired by classic Macromedia Flash Stage listeners:
1. Native window events (`keydown`, `keyup`, `pointerdown`, `click`, `touchstart`) are captured by dedicated, reference-counted listeners.
2. Standardised browser custom events (`flash:keystroke` and `flash:tap`) are dispatched across the document bus with normalised payloads (including 0.0 to 1.0 viewport coordinates and input field filtering).
3. Any component or hook (`useKeyStroke`, `useTap`, `<Stage />`, or `<FlashInteraction />`) can subscribe to these interactions declaratively.

```
┌─────────────────────────────────┐
│ User Keypress or Viewport Tap   │
└────────────────┬────────────────┘
                 │
                 ▼ CustomEvent('flash:keystroke' | 'flash:tap')
┌─────────────────────────────────┐
│ Event Bus & Normalised Payloads │
│ - Normalised Viewport X/Y (0..1)│
│ - Form Input Detection & Filter │
└────────────────┬────────────────┘
                 │
                 ▼
┌─────────────────────────────────┐
│ useKeyStroke() / useTap()       │
│ <FlashInteraction /> / <Stage />│
└─────────────────────────────────┘
```

---

## Event Constants

```typescript
import { FLASH_KEYSTROKE_EVENT, FLASH_TAP_EVENT } from '@goldlabelapps/flash';

// FLASH_KEYSTROKE_EVENT === 'flash:keystroke'
// FLASH_TAP_EVENT === 'flash:tap'
```

---

## Event Payloads

### `KeyStrokeEventDetail`

| Property | Type | Description |
| :--- | :--- | :--- |
| `key` | `string` | The key value (e.g. `'Escape'`, `'Enter'`, `'ArrowLeft'`). |
| `code` | `string` | Physical key code (e.g. `'KeyA'`, `'Enter'`). |
| `altKey` | `boolean` | State of Alt / Option key modifier. |
| `ctrlKey` | `boolean` | State of Control key modifier. |
| `metaKey` | `boolean` | State of Command / Windows key modifier. |
| `shiftKey` | `boolean` | State of Shift key modifier. |
| `repeat` | `boolean` | Whether key stroke is repeating. |
| `type` | `'keydown' \| 'keyup'` | Event trigger type. |
| `isInput` | `boolean` | True when the keystroke originated inside an editable form element. |
| `targetTagName` | `string \| undefined` | Tag name of the event target in lower case. |
| `timestamp` | `number` | High-resolution timestamp. |

### `TapEventDetail`

| Property | Type | Description |
| :--- | :--- | :--- |
| `x`, `y` | `number` | Viewport-relative coordinates (aliases for clientX/clientY). |
| `clientX`, `clientY` | `number` | Viewport-relative pixel coordinates. |
| `pageX`, `pageY` | `number` | Document-relative coordinates including scroll offset. |
| `screenX`, `screenY` | `number` | Physical screen pixel coordinates. |
| `viewportWidth` | `number` | Window viewport width in CSS pixels. |
| `viewportHeight` | `number` | Window viewport height in CSS pixels. |
| `normalizedX` | `number` | Normalised horizontal position across viewport (0.0 to 1.0). |
| `normalizedY` | `number` | Normalised vertical position across viewport (0.0 to 1.0). |
| `pointerType` | `'mouse' \| 'touch' \| 'pen' \| 'unknown'` | Device pointer category. |
| `isInput` | `boolean` | True when the tap originated inside an interactive form element. |
| `targetTagName` | `string \| undefined` | Tag name of the event target in lower case. |
| `timestamp` | `number` | High-resolution timestamp. |

---

## React Hooks

### `useKeyStroke`

Listens for keystrokes matching specified keys, automatically ignoring form inputs by default:

```tsx
import { useKeyStroke } from '@goldlabelapps/flash';

export function ModalView({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  useKeyStroke(
    (detail) => {
      onClose();
    },
    { keys: ['Escape'], enabled: isOpen }
  );

  return <div>Modal Content</div>;
}
```

### `useTap`

Listens for viewport tap and click interactions with normalised coordinates:

```tsx
import { useTap } from '@goldlabelapps/flash';

export function InteractiveCanvas() {
  useTap((detail) => {
    console.log(`Tapped viewport at: ${detail.clientX}, ${detail.clientY}`);
    console.log(`Normalised coordinates: ${detail.normalizedX * 100}%, ${detail.normalizedY * 100}%`);
  });

  return <div>Canvas Layer</div>;
}
```

---

## Declarative Components

### `<FlashInteraction />`

Mounts interaction listeners globally at root layout level:

```tsx
import { FlashInteraction } from '@goldlabelapps/flash';

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <FlashInteraction
      enableKeyStroke={true}
      enableTap={true}
      ignoreInputs={true}
      onKeyStroke={(detail) => {
        // Optional global tap/keystroke handler
      }}
    >
      {children}
    </FlashInteraction>
  );
}
```

### `<Stage />` Integration

The `<Stage />` component accepts optional interaction callbacks:

```tsx
import { Stage } from '@goldlabelapps/flash';

export function GameStage() {
  return (
    <Stage
      listenInteractions={true}
      onTap={(detail) => console.log('Stage tapped', detail.normalizedX, detail.normalizedY)}
      onKeyStroke={(detail) => console.log('Key stroke', detail.key)}
    >
      <div>Game Scene</div>
    </Stage>
  );
}
```

---

## Imperative Dispatchers

You can manually trigger events from any script, test, or timeline callback:

```typescript
import { dispatchKeyStroke, dispatchTap } from '@goldlabelapps/flash';

// Emit synthetic key stroke
dispatchKeyStroke({ key: 'Enter', code: 'Enter' });

// Emit synthetic viewport tap
dispatchTap({ clientX: 300, clientY: 200 });
```
