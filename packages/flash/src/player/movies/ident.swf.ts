/**
 * Modern Flash Ident Movie (.swf.js)
 *
 * Standalone compiled Flash movie module containing the Ident MovieClip,
 * vector glyphs, split-flap typography, and GSAP sproing physics.
 */

import React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { Ident } from '../../MovieClips/Ident';
import type { IdentProps } from '../../MovieClips/Ident/types';
import type {
  FlashMovieDefinition,
  FlashMovieInstance,
  FlashMovieManifest,
  FlashStageContext,
} from '../types';

export const manifest: FlashMovieManifest = {
  id: 'ident',
  name: 'Modern Flash Ident',
  version: '1.0.0',
  description: 'Vector brand ident with GSAP sproing physics, split-flap typography, and audio cues.',
  author: 'Goldlabel°',
  stage: {
    width: '100%',
    height: '100%',
    aspectRatio: '16/9',
    backgroundColor: '#070709',
    fps: 60,
  },
  defaultProps: {
    headline: 'Modern Flash',
    tagline: 'Vector motion for the modern web.',
    ctaLabel: 'Explore Modern Flash',
    href: 'https://modern-flash.pro',
    target: '_blank',
    showDomainBadge: true,
    autoPlay: true,
    loop: true,
    speed: 1,
    soundEnabled: true,
    background: 'sky',
  },
};

export function mount(context: FlashStageContext): FlashMovieInstance {
  const container = context.container;
  const root: Root = createRoot(container);

  let currentProps: IdentProps = {
    ...(manifest.defaultProps as unknown as IdentProps),
    ...(context.props as unknown as IdentProps),
    onComplete: () => {
      context.onComplete?.();
      context.dispatchEvent('flash:complete', { id: manifest.id });
    },
  };

  const render = (props: IdentProps) => {
    root.render(React.createElement(Ident, props));
  };

  // Initial render
  render(currentProps);

  return {
    play(): void {
      currentProps = { ...currentProps, autoPlay: true };
      render(currentProps);
    },
    pause(): void {
      currentProps = { ...currentProps, autoPlay: false, loop: false };
      render(currentProps);
    },
    stop(): void {
      currentProps = { ...currentProps, autoPlay: false, loop: false };
      render(currentProps);
    },
    destroy(): void {
      try {
        root.unmount();
      } catch (err) {
        console.warn('[IdentMovie] Error during root unmount:', err);
      }
    },
    setProps(newProps: Record<string, unknown>): void {
      currentProps = {
        ...currentProps,
        ...(newProps as unknown as IdentProps),
      };
      render(currentProps);
    },
  };
}

export const definition: FlashMovieDefinition = {
  manifest,
  mount,
};

// Auto-register in global FlashPlayer registry if loaded via traditional <script>
if (typeof window !== 'undefined') {
  const win = window as unknown as { FlashPlayer?: { registerMovie: (def: FlashMovieDefinition) => void } };
  win.FlashPlayer?.registerMovie(definition);
}

export default definition;
