'use client';

import React, { useRef } from 'react';
import { gsap } from 'gsap';
import {
  Flash,
  registerActionScript,
  type FlashHandle,
} from '@goldlabelapps/flash';

// 1. Register the custom ActionScript timeline factory in the global registry
registerActionScript('pulsing-ring', ({ target, loop = false, speed = 1, onComplete }) => {
  const tl = gsap.timeline({ repeat: loop ? -1 : 0, onComplete });
  tl.timeScale(speed);

  tl.fromTo(
    target,
    { scale: 0.8, opacity: 0.4 },
    { scale: 1.15, opacity: 1, duration: 0.75, ease: 'sine.inOut', yoyo: true, repeat: 1 }
  );

  return tl;
});

/**
 * Example demonstrating how an ActionScript registered in the global registry
 * is controlled via FlashHandle refs and rendered through <Flash />.
 */
export function ActionScriptRegistryMovie() {
  const flashRef = useRef<FlashHandle>(null);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
      <Flash
        ref={flashRef}
        movie="logo"
        width={360}
        height={240}
        color="#0f172a"
        loop
        autoPlay
      />

      <div style={{ display: 'flex', gap: 8 }}>
        <button
          onClick={() => flashRef.current?.play()}
          style={{ padding: '6px 12px', cursor: 'pointer' }}
        >
          Play
        </button>
        <button
          onClick={() => flashRef.current?.pause()}
          style={{ padding: '6px 12px', cursor: 'pointer' }}
        >
          Pause
        </button>
        <button
          onClick={() => flashRef.current?.restart()}
          style={{ padding: '6px 12px', cursor: 'pointer' }}
        >
          Restart
        </button>
        <button
          onClick={() => flashRef.current?.corkScrew?.('in')}
          style={{ padding: '6px 12px', cursor: 'pointer' }}
        >
          Corkscrew In
        </button>
      </div>
    </div>
  );
}

export default ActionScriptRegistryMovie;
