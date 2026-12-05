'use client';

export { Flash } from './Flash';
export { Stage } from './Stage';
export { LightningBolt } from './MovieClips/LightningBolt';
export { Logo } from './MovieClips/Logo';
export { Pingpongball } from './MovieClips/Pingpongball';
export { LoadingMC, LoadingMC as NXLoading, LoadingAS, loadingActionScript, CharacterAvatar, CHARACTER_NAMES } from './MovieClips/Loading';
export type { LoadingMCProps, CharacterName, CharacterAvatarProps } from './MovieClips/Loading';
export { TraceMC } from './MovieClips/Trace';
export { CleverText } from './MovieClips/CleverText';
export { BlingText, default as BlingTextDefault } from './MovieClips/BlingText/BlingText';
export type { BlingTextProps } from './MovieClips/BlingText';
export { TitleText, default as TitleTextDefault } from './MovieClips/TitleText';
export type { TitleTextProps } from './MovieClips/TitleText';
export { ImageMC, default as ImageMCDefault } from './MovieClips/ImageMC';
export type { ImageMCProps } from './MovieClips/ImageMC';
export { default as CleverTextShortcode } from './MovieClips/CleverText/CleverTextShortcode';
export { FlashMovieShortcode, default as FlashMovie } from './MovieClips/FlashMovie/FlashMovieShortcode';
export { SpriteMC, SpriteMC as Sprite } from './MovieClips/Sprite/SpriteMC';
export { SpriteArtwork } from './MovieClips/Sprite/SpriteArtwork';
export { fireConfetti } from './MovieClips/Confetti';
export { NXLoader } from './MovieClips/NXLoader';
export type { NXLoaderProps } from './MovieClips/NXLoader';
export { AdvertOverlay } from './MovieClips/AdvertOverlay';
export type { AdvertOverlayProps } from './MovieClips/AdvertOverlay';
import * as PlayingCards from './MovieClips/PlayingCards';
export { PlayingCards };
export type { ConfettiSparklesOptions, ConfettiOptions } from './MovieClips/Confetti';

export { Blackjack, blackjackActionScript } from './MovieClips/Blackjack';
export type { BlackjackProps } from './types';
export { Ident } from './MovieClips/Ident';
export type { IdentProps } from './MovieClips/Ident/types';
export { FlashPlayerElement, FlashPlayerAPI, FlashRegistry } from './player';
export type { FlashMovieDefinition, FlashMovieInstance, FlashMovieManifest, StageScaleMode } from './player';

export {
  actionScripts,
  getActionScript,
  registerActionScript,
  corkscrewActionScript,
  corkScrew,
  corkscrew,
  asMovieClip,
  twistActionScript,
  twist,
  flipInXActionScript,
  flipInX,
} from './ActionScript';
export type {
  CorkScrewDirection,
  CorkScrewOptions,
  FadeOptions,
  MovieClipInstance,
  TwistOptions,
  FlipInXOptions,
} from './ActionScript';
export type { LightningBoltProps } from './MovieClips/LightningBolt';
export type { CleverTextProps, CleverTextOptions } from './MovieClips/CleverText';
export { SoundWrapper, playSound, useSound, FLASH_SOUND_EVENT } from './Sound';
export type {
  SoundSlug,
  BuiltinSoundSlug,
  SoundOptions,
  PlaySoundEventDetail,
  SoundWrapperProps,
} from './Sound';

export {
  FLASH_KEYSTROKE_EVENT,
  FLASH_TAP_EVENT,
  isInputElement,
  dispatchKeyStroke,
  dispatchTap,
  attachKeyStrokeListener,
  attachTapListener,
  attachFlashInteractions,
  useKeyStroke,
  useTap,
  FlashInteraction,
} from './Interaction';
export type {
  KeyStrokeEventDetail,
  TapEventDetail,
  KeyStrokeListenerOptions,
  TapListenerOptions,
  FlashInteractionProps,
} from './Interaction';

export type {
  ActionScriptFactory,
  ActionScriptOptions,
  BuiltinMovie,
  FlashHandle,
  FlashProps,
  LogoProps,
  MovieName,
  PingpongballProps,
  StageProps,
  TraceMCProps,
} from './types';

