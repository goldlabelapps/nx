"use client";

import { gsap } from 'gsap';
import type { ActionScriptOptions } from '../../types';

export class NXLoaderAS {
  private timeline?: gsap.core.Timeline;

  destroy() {
    if (this.timeline) {
      this.timeline.kill();
    }
  }
}

export function nxLoaderActionScript({
  target,
  loop = true,
  onComplete,
  speed = 1,
}: ActionScriptOptions): gsap.core.Timeline {
  const shineEl = target.querySelector<HTMLElement>('[data-nx-loader-shine="true"]');
  const textEl = target.querySelector<HTMLElement>('[data-nx-loader-text="true"]');

  const tl = gsap.timeline({
    repeat: loop ? -1 : 0,
    repeatDelay: 1.5, // short delay between cycles
    onComplete,
  });

  tl.timeScale(speed);

  // 1. Shine sweep animation across text
  if (shineEl) {
    gsap.set(shineEl, {
      xPercent: -100,
    });

    tl.to(
      shineEl,
      {
        xPercent: 200,
        duration: 1.8,
        ease: 'power2.inOut',
      },
      0
    );
  }

  // 2. Subtle size cycle ("bulge" pulse matching the sweep)
  if (textEl) {
    gsap.set(textEl, {
      scale: 1,
      transformOrigin: 'center center',
    });

    tl.to(
      textEl,
      {
        scale: 1.05,
        duration: 0.9,
        ease: 'sine.out',
        yoyo: true,
        repeat: 1,
      },
      0
    );
  }

  return tl;
}

export default NXLoaderAS;
