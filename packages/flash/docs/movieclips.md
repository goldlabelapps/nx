# MovieClips Catalog

Comprehensive documentation for all visual MovieClip components provided by `@goldlabelapps/flash`.

MovieClips are purely presentational React components that render graphics, vectors, typographic displays, or game surfaces without baking in infinite timeline loops.

---

## Typography MovieClips

### `<TitleText />`
A responsive, auto-scaling headline component. As headline text lengthens, `TitleText` automatically calculates and reduces the font size so text never wraps uncontrollably or overflows the stage bounds.

```tsx
import { TitleText } from '@goldlabelapps/flash';

<TitleText
  text="GRAND PRIX 2026"
  color="#f59e0b"
  align="center"
  autoSize={true}
/>
```

#### Props

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `text` | `string` | (required) | Title text string. |
| `color` | `string` | `'#ffffff'` | Text fill colour. |
| `align` | `'left' \| 'center' \| 'right'` | `'center'` | Text alignment. |
| `autoSize` | `boolean` | `true` | Dynamically adjusts font size based on string length. |
| `fontFamily` | `string` | `undefined` | Custom font family override. |
| `className` | `string` | `undefined` | Optional CSS class name. |
| `style` | `CSSProperties` | `undefined` | Inline styles. |

---

### `<CleverText />`
A monospace typewriter component featuring customizable typing speeds, blinking cursor styling, Markdown stripping, completion callbacks, and active playhead control.

```tsx
import { useState } from 'react';
import { CleverText } from '@goldlabelapps/flash';

export function TerminalLog() {
  const [active, setActive] = useState(true);

  return (
    <div>
      <CleverText
        markdown="Initializing **Flash Runtime** v4.0.2..."
        speed={30}
        cursor="█"
        active={active}
        onFinish={() => console.log('Sequence finished')}
      />
      <button onClick={() => setActive(!active)}>Toggle Stream</button>
    </div>
  );
}
```

#### Props

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `markdown` | `string` | (required) | Content string with optional basic Markdown styling. |
| `speed` | `number` | `30` | Milliseconds per character. |
| `cursor` | `string` | `'_'` | Cursor character displayed at the playhead. |
| `active` | `boolean` | `true` | When true, types characters incrementally; when false, pauses. |
| `onFinish` | `() => void` | `undefined` | Invoked when the entire string has typed out. |
| `className` | `string` | `undefined` | Optional CSS class. |

---

### `<BlingText />`
A shimmering metallic text component featuring an animated gradient sheen sweep. Ideal for victory alerts, rewards, high scores, or featured headings.

```tsx
import { BlingText } from '@goldlabelapps/flash';

<BlingText
  text="JACKPOT WINNER!"
  fontSize="2.5rem"
  textColor="#facc15"
  shineColor="#ffffff"
  speed={1.2}
  loop={true}
/>
```

#### Props

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `text` | `string` | (required) | Text to render with shine effect. |
| `fontSize` | `string` | `'2rem'` | CSS font-size string. |
| `textColor` | `string` | `'rgba(255, 215, 0, 0.85)'` | Base fill colour. |
| `shineColor` | `string` | `'#ffffff'` | Moving highlight sweep colour. |
| `speed` | `number` | `1.2` | Duration in seconds per shine sweep. |
| `loop` | `boolean` | `true` | Whether the shine animation repeats continuously. |

---

## Characters & Loaders

### `<CharacterAvatar />`
Modular retro avatar graphics for games, character dialogues, and loader loops.

```tsx
import { CharacterAvatar, CHARACTER_NAMES, type CharacterName } from '@goldlabelapps/flash';

<CharacterAvatar character="dapper" size={80} />
```

Supported character keys in `CHARACTER_NAMES`:
- `'biker'`
- `'chix'`
- `'dapper'`
- `'hippy'`
- `'hipster'`
- `'mumma'`
- `'punk'`
- `'rasta'`
- `'rocker'`

---

### `<NXLoader />` & `<LoadingMC />`
Animated SVG loader spinners with rotating character frames.

```tsx
import { NXLoader, LoadingMC } from '@goldlabelapps/flash';

<NXLoader width={100} height={100} />
<LoadingMC size={64} active={true} />
```

---

## Sprites & Vectors

### `<SpriteMC />` & `<SpriteArtwork />`
An 8-directional sprite system representing directional character avatars in motion or idle states.

```tsx
import { SpriteMC } from '@goldlabelapps/flash';

<SpriteMC
  size={64}
  direction="NE" // 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW'
  moving={true}
/>
```

---

### `<LightningBolt />`
A procedural animated vector lightning bolt with customizable fill, stroke, and scale.

```tsx
import { LightningBolt } from '@goldlabelapps/flash';

<LightningBolt width={120} height={120} color="#f59e0b" />
```

---

### `<Logo />` & `<Pingpongball />`
Foundational vector shapes:

```tsx
import { Logo, Pingpongball } from '@goldlabelapps/flash';

<Logo text="NX°" color="#38bdf8" size={48} />
<Pingpongball size={20} color="#ffffff" x={0} y={0} />
```

---

## Games & Cards

### `<Blackjack />`
Interactive card game MovieClip with deal animations, hand totals, and hit/stand buttons.

```tsx
import { Blackjack } from '@goldlabelapps/flash';

<Blackjack width={500} height={320} title="HIGH ROLLER BLACKJACK" />
```

---

### `PlayingCards.*`
Comprehensive playing card visual system:

```tsx
import { PlayingCards } from '@goldlabelapps/flash';

<PlayingCards.CardSingle suit="hearts" rank="K" faceUp={true} />
<PlayingCards.CardBack />
```

---

## Overlays & Particles

### `fireConfetti(options)`
Celebratory particle explosion powered by `canvas-confetti`.

```tsx
import { fireConfetti } from '@goldlabelapps/flash';

fireConfetti({
  particleCount: 80,
  spread: 60,
  origin: { y: 0.6 },
});
```

---

### `<TraceMC />` & `<AdvertOverlay />`
- `<TraceMC movie="my-movie" active={true} />`: On-stage debug HUD showing movie status.
- `<AdvertOverlay />`: Floating promotional overlay banner.
