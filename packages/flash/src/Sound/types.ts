import type { ReactNode } from 'react';

/**
 * Built-in sound slugs matching files in /mp3/manifest.json.
 */
export type BuiltinSoundSlug =
  | 'button-click'
  | 'confirm'
  | 'error'
  | 'hover'
  | 'notification'
  | 'toggle';

/**
 * Sound slug allowing built-in autocomplete while remaining open for custom slugs.
 */
export type SoundSlug = BuiltinSoundSlug | (string & {});

/**
 * Options passed when triggering sound playback.
 */
export interface SoundOptions {
  /** Playback volume from 0.0 to 1.0 (default: 1.0). */
  volume?: number;
  /** Whether playback should loop (default: false). */
  loop?: boolean;
}

/**
 * Details passed in the custom sound event.
 */
export interface PlaySoundEventDetail extends SoundOptions {
  slug: SoundSlug;
}

/**
 * Props for the SoundWrapper component.
 */
export interface SoundWrapperProps {
  /** Base URL path to sound directory (default: '/mp3'). */
  basePath?: string;
  /** Global volume multiplier from 0.0 to 1.0 (default: 1.0). */
  volume?: number;
  /** Disable sound playback globally (default: false). */
  disabled?: boolean;
  /** Pre-load sound files into memory on mount (default: true). */
  preload?: boolean;
  /** Custom mapping from slug to filename/path. */
  manifest?: Record<string, string>;
  /** Children elements wrapped by the sound listener. */
  children?: ReactNode;
}
