# MovieClips Catalog

A comprehensive catalogue of visual components and display objects available in `@goldlabelapps/flash`.

## Typographic MovieClips

### `<TitleText />`
Responsive, auto-sizing headline component. Shrinks font size when text length expands to prevent stage clipping.

```tsx
import { TitleText } from '@goldlabelapps/flash';

<TitleText
  text="RETRO ARCADE 2026"
  color="#38bdf8"
  align="center"
  autoSize={true}
  className="arcade-title"
/>
```

Props:
- `text`: string (required)
- `color`: string (default: `'#ffffff'`)
- `align`: `'left' | 'center' | 'right'` (default: `'center'`)
- `autoSize`: boolean (default: `true`)
- `fontFamily`: string (optional)
- `className`: string (optional)
- `style`: CSSProperties (optional)

---

### `<CleverText />`
Monospace typewriter text effect with customizable typing speeds, cursor character, markdown stripping, and active state controls.

```tsx
import { CleverText } from '@goldlabelapps/flash';

<CleverText
  markdown="Connecting to **Flash Gateway** on port 8080..."
  speed={30}
  cursor="_"
  active={true}
  onFinish={() => console.log('Finished typing')}
/>
```

Props:
- `markdown`: string (required)
- `speed`: number in ms per character (default: `30`)
- `cursor`: string (default: `'_'`)
- `active`: boolean (default: `true`)
- `onFinish`: () => void (optional)

---

### `<BlingText />`
High-impact metallic shimmer/shine sweep text animation. Ideal for high scores, awards, and victory states.

```tsx
import { BlingText } from '@goldlabelapps/flash';

<BlingText
  text="JACKPOT!"
  fontSize="2.5rem"
  textColor="#facc15"
  shineColor="#ffffff"
  speed={1.2}
  loop={true}
/>
```

---

## Characters, Loaders & Graphics

### `<CharacterAvatar />`
Modular character avatars designed for retro games, loaders, and dialogue cards.

```tsx
import { CharacterAvatar, type CharacterName } from '@goldlabelapps/flash';

<CharacterAvatar character="dapper" size={64} />
```

Available `character` names:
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

### `<NXLoader />` / `<LoadingMC />`
Pre-packaged animated SVG loading spinners with character cycles.

```tsx
import { NXLoader, LoadingMC } from '@goldlabelapps/flash';

<NXLoader width={120} height={120} />
<LoadingMC size={80} active />
```

---

### `<LightningBolt />`
Procedural animated vector lightning SVG with customizable colours and dimensions.

```tsx
import { LightningBolt } from '@goldlabelapps/flash';

<LightningBolt width={120} height={120} color="#eab308" />
```

---

### `<SpriteMC />` & `<SpriteArtwork />`
Multi-frame 8-directional sprite system with movement and facing directions.

```tsx
import { SpriteMC } from '@goldlabelapps/flash';

<SpriteMC
  size={64}
  direction="E"   // 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW'
  moving={true}
/>
```

---

### `<Logo />` & `<Pingpongball />`
Core graphic primitives used in the standard built-in movies.

```tsx
import { Logo, Pingpongball } from '@goldlabelapps/flash';

<Logo text="NX°" color="#f59e0b" size={48} />
<Pingpongball size={24} color="#ffffff" x={0} y={0} />
```

---

## Games, Cards & Overlays

### `<Blackjack />`
Interactive card game MovieClip with deal animations, score totals, and hit/stand buttons.

```tsx
import { Blackjack } from '@goldlabelapps/flash';

<Blackjack width="100%" height={320} title="VEGAS STRIP BLACKJACK" />
```

---

### `PlayingCards.*`
Comprehensive playing card rendering system including individual cards (`CardSingle`), suits, ranks, and card decks.

```tsx
import { PlayingCards } from '@goldlabelapps/flash';

<PlayingCards.CardSingle suit="spades" rank="A" faceUp={true} />
```

---

### `fireConfetti(options)`
Celebratory particle effect powered by `canvas-confetti`.

```tsx
import { fireConfetti } from '@goldlabelapps/flash';

fireConfetti({
  particleCount: 100,
  spread: 70,
  origin: { y: 0.6 },
});
```

---

### `<TraceMC />` & `<AdvertOverlay />`
- `TraceMC`: On-stage debug HUD showing movie title, loop status, and runtime info.
- `AdvertOverlay`: Floating promotional modal overlay for ads, sponsorships, and announcements.
