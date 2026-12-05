/**
 * Modern Flash Govmint Movie (.swf.js)
 *
 * Standalone compiled Flash movie module containing the Govmint MovieClip,
 * Tudor Crown heraldry, GDS typography, and GSAP stage choreography.
 */

import React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { Govmint } from '../../MovieClips/Govmint';
import type { GovmintProps } from '../../MovieClips/Govmint/types';
import type {
  FlashMovieDefinition,
  FlashMovieInstance,
  FlashMovieManifest,
  FlashStageContext,
} from '../types';

export const manifest: FlashMovieManifest = {
  id: 'govmint',
  name: 'Govmint Flash Movie',
  version: '1.0.0',
  description: 'Vector GOV.UK GDS government standards banner with Tudor Crown heraldry, royal blue background, and repository call to action.',
  author: 'Goldlabel°',
  stage: {
    width: '100%',
    height: '100%',
    aspectRatio: '16/9',
    backgroundColor: '#FFFFFF',
    fps: 60,
  },
  defaultProps: {
    ctaLabel: 'Repository',
    href: 'https://github.com/goldlabelapps/government-standard',
    target: '_blank',
    autoPlay: true,
    loop: true,
    speed: 1,
  },
};

export function mount(context: FlashStageContext): FlashMovieInstance {
  const container = context.container;
  const root: Root = createRoot(container);

  let currentProps: GovmintProps = {
    ...(manifest.defaultProps as unknown as GovmintProps),
    ...(context.props as unknown as GovmintProps),
    onComplete: () => {
      context.onComplete?.();
      context.dispatchEvent('flash:complete', { id: manifest.id });
    },
  };

  const render = (props: GovmintProps) => {
    root.render(React.createElement(Govmint, props));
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
        console.warn('[GovmintMovie] Error during root unmount:', err);
      }
    },
    setProps(newProps: Record<string, unknown>): void {
      currentProps = {
        ...currentProps,
        ...(newProps as unknown as GovmintProps),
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
