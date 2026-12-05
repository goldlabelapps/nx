'use client';

import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import {
  Stage,
  TitleText,
  CleverText,
  LightningBolt,
  asMovieClip,
} from '@goldlabelapps/flash';

export interface CustomMovieStageProps {
  title?: string;
  subtitle?: string;
  width?: string | number;
  height?: string | number;
  backgroundColor?: string;
}

/**
 * Example of a custom Flash Movie combining typography, SVG effects,
 * and imperative ActionScript choreographies inside a bounded Stage.
 */
export function CustomMovieStage({
  title = 'ARCADE MATRIX',
  subtitle = 'Press start to initiate the Flash sequence.',
  width = 640,
  height = 360,
  backgroundColor = '#0b0f19',
}: CustomMovieStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const boltRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (!containerRef.current) return;

    // Wrap stage content in an asMovieClip helper
    const mc = asMovieClip(containerRef.current);
    if (!mc) return;

    // Spin into view with corkScrew
    mc.corkScrew('in', { duration: 1.2, rotations: 2 });

    // Choreograph subtle floating motion with GSAP
    const floatTl = gsap.to(containerRef.current, {
      y: -8,
      duration: 2,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
      delay: 1.2,
    });

    return () => {
      floatTl.kill();
    };
  }, []);

  const triggerShockwave = () => {
    setActive(true);
    if (boltRef.current) {
      gsap.fromTo(
        boltRef.current,
        { opacity: 0, scale: 0.5 },
        {
          opacity: 1,
          scale: 1.2,
          duration: 0.3,
          repeat: 3,
          yoyo: true,
          ease: 'power2.out',
          onComplete: () => {
            gsap.to(boltRef.current, { opacity: 0.2, scale: 1, duration: 0.5 });
          },
        }
      );
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
      <Stage width={width} height={height} color={backgroundColor}>
        <div
          ref={containerRef}
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            padding: 24,
            boxSizing: 'border-box',
          }}
        >
          {/* Background SVG Lightning Bolt MovieClip */}
          <div
            ref={boltRef}
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              pointerEvents: 'none',
              opacity: 0.2,
            }}
          >
            <LightningBolt color="#f59e0b" width={200} height={200} />
          </div>

          {/* Typographic Title MovieClip */}
          <div style={{ zIndex: 1, marginBottom: 12 }}>
            <TitleText text={title} color="#38bdf8" align="center" autoSize />
          </div>

          {/* Typewriter Subtitle MovieClip */}
          <div style={{ zIndex: 1, maxWidth: 480, textAlign: 'center' }}>
            <CleverText
              markdown={subtitle}
              speed={28}
              cursor="█"
              active={active}
            />
          </div>
        </div>
      </Stage>

      <div style={{ display: 'flex', gap: 8 }}>
        <button
          onClick={triggerShockwave}
          style={{
            padding: '8px 16px',
            backgroundColor: '#0284c7',
            color: '#ffffff',
            border: 'none',
            borderRadius: 6,
            cursor: 'pointer',
            fontWeight: 600,
          }}
        >
          Shockwave
        </button>
      </div>
    </div>
  );
}

export default CustomMovieStage;
