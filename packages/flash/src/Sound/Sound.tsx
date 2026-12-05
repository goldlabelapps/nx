'use client';

import React, { useEffect, useCallback, useRef } from 'react';
import type {
  SoundSlug,
  SoundOptions,
  PlaySoundEventDetail,
  SoundWrapperProps,
} from './types';

export const FLASH_SOUND_EVENT = 'flash:playsound';

const DEFAULT_SLUGS = [
  'button-click',
  'confirm',
  'error',
  'hover',
  'notification',
  'toggle',
] as const;

/**
 * Dispatch a sound effect action by slug.
 * Can be imported from `@goldlabelapps/flash` and called from anywhere (React, GSAP timeline, event handlers).
 */
export function playSound(slug: SoundSlug, options?: SoundOptions): void {
  if (typeof window === 'undefined') return;

  const detail: PlaySoundEventDetail = {
    slug,
    ...options,
  };

  const event = new CustomEvent<PlaySoundEventDetail>(FLASH_SOUND_EVENT, {
    detail,
    bubbles: true,
  });

  window.dispatchEvent(event);
}

/**
 * Hook to retrieve a function for triggering a specific sound slug or dynamic sounds.
 */
export function useSound(defaultSlug?: SoundSlug) {
  const play = useCallback(
    (overrideSlug?: SoundSlug, options?: SoundOptions) => {
      const targetSlug = overrideSlug || defaultSlug;
      if (targetSlug) {
        playSound(targetSlug, options);
      }
    },
    [defaultSlug],
  );

  return { playSound: play };
}

/**
 * React container wrapper that listens for `playSound` actions and manages HTML5 audio playback.
 * Integrates seamlessly with service worker cached MP3 static assets.
 */
export function SoundWrapper({
  basePath = '/mp3',
  volume = 1.0,
  disabled = false,
  preload = true,
  manifest,
  children,
}: SoundWrapperProps) {
  const audioCacheRef = useRef<Map<string, HTMLAudioElement>>(new Map());

  const getAudioUrl = useCallback(
    (slug: string): string => {
      if (manifest && manifest[slug]) {
        return manifest[slug];
      }
      return `${basePath.replace(/\/$/, '')}/${slug}.mp3`;
    },
    [basePath, manifest],
  );

  const getOrCreateAudio = useCallback(
    (slug: string): HTMLAudioElement | null => {
      if (typeof window === 'undefined' || typeof Audio === 'undefined') {
        return null;
      }
      const url = getAudioUrl(slug);
      let audio = audioCacheRef.current.get(url);
      if (!audio) {
        audio = new Audio(url);
        audioCacheRef.current.set(url, audio);
      }
      return audio;
    },
    [getAudioUrl],
  );

  // Pre-load audio files on mount if preload is enabled
  useEffect(() => {
    if (!preload || typeof window === 'undefined' || typeof Audio === 'undefined') {
      return;
    }

    const slugsToPreload = manifest ? Object.keys(manifest) : DEFAULT_SLUGS;
    slugsToPreload.forEach((slug) => {
      const url = getAudioUrl(slug);
      if (!audioCacheRef.current.has(url)) {
        const audio = new Audio(url);
        audio.preload = 'auto';
        audioCacheRef.current.set(url, audio);
      }
    });
  }, [preload, manifest, getAudioUrl]);

  // Listen for playSound custom events
  useEffect(() => {
    if (typeof window === 'undefined' || disabled) {
      return;
    }

    const handlePlaySound = (event: Event) => {
      const customEvent = event as CustomEvent<PlaySoundEventDetail>;
      const { slug, volume: soundVolume = 1.0, loop = false } = customEvent.detail || {};

      if (!slug) return;

      const audio = getOrCreateAudio(slug);

      if (audio) {
        // Clone audio element if it's currently playing to allow overlapping sounds
        let targetAudio = audio;
        if (!audio.paused && audio.currentTime > 0) {
          targetAudio = audio.cloneNode() as HTMLAudioElement;
        }

        targetAudio.volume = Math.max(0, Math.min(1, soundVolume * volume));
        targetAudio.loop = loop;
        targetAudio.currentTime = 0;

        targetAudio.play().catch(() => {
          // Autoplay policy restrictions or silent handling
        });
      }
    };

    window.addEventListener(FLASH_SOUND_EVENT, handlePlaySound);

    return () => {
      window.removeEventListener(FLASH_SOUND_EVENT, handlePlaySound);
    };
  }, [disabled, volume, getOrCreateAudio]);

  return <>{children}</>;
}
