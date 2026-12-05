/**
 * Modern Flash Goldlabel Movie (.swf.js)
 *
 * Standalone compiled Flash movie module containing the Goldlabel MovieClip,
 * 1200x630 Open Graph resolution, Pingpongball degree character sproing physics,
 * and event-driven light/dark mode coordination.
 */

import React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { Goldlabel } from '../../MovieClips/Goldlabel';
import type { GoldlabelProps } from '../../MovieClips/Goldlabel/types';
import type {
  FlashMovieDefinition,
  FlashMovieInstance,
  FlashMovieManifest,
  FlashStageContext,
} from '../types';

export const manifest: FlashMovieManifest = {
  id: 'goldlabel',
  name: 'Goldlabel° Flash Movie',
  version: '1.0.0',
  description:
    'Vector Goldlabel brand ident optimised for 1200x630 Open Graph display with Pingpongball degree sproing physics and light/dark mode event support.',
  author: 'Goldlabel°',
  stage: {
    width: 1200,
    height: 630,
    aspectRatio: '1200/630',
    backgroundColor: '#000000',
    fps: 60,
  },
  defaultProps: {
    mode: 'dark',
    autoPlay: true,
    loop: true,
    speed: 1,
    holdDuration: 3,
  },
};

export function mount(context: FlashStageContext): FlashMovieInstance {
  const container = context.container;
  const root: Root = createRoot(container);

  let currentProps: GoldlabelProps = {
    ...(manifest.defaultProps as unknown as GoldlabelProps),
    ...(context.props as unknown as GoldlabelProps),
    onComplete: () => {
      context.onComplete?.();
      context.dispatchEvent('flash:complete', { id: manifest.id });
    },
  };

  const render = (props: GoldlabelProps) => {
    root.render(React.createElement(Goldlabel, props));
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
        console.warn('[GoldlabelMovie] Error during root unmount:', err);
      }
    },
    setProps(newProps: Record<string, unknown>): void {
      currentProps = {
        ...currentProps,
        ...(newProps as unknown as GoldlabelProps),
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
  const win = window as unknown as {
    FlashPlayer?: { registerMovie: (def: FlashMovieDefinition) => void };
  };
  win.FlashPlayer?.registerMovie(definition);
}

export default definition;
