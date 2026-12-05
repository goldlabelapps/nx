import { useCallback, useEffect, useMemo, useRef, type CSSProperties } from 'react';
import { gsap } from 'gsap';
import { LightningBolt } from '../LightningBolt';
import { IdentChar } from './IdentChar';
import { Sky } from './Sky';
import { prefersReducedMotion } from '../../themes/apple/sproing';
import type { IdentProps } from './types';

/**
 * Iconic Flash pixel block font stack for the ident wordmark.
 *
 * A deliberate homage to the golden age of Macromedia Flash (Flash 4/5/MX),
 * when web designers created bitmap screen fonts (Silkscreen, FontsForFlash, 04b)
 * to bypass vector antialiasing blur and achieve microscopic grid-aligned perfection.
 */
const PIXEL_FONT_FAMILY =
  "'Press Start 2P', 'Silkscreen', 'Pixelify Sans', 'Courier New', monospace";

/**
 * Calibration tokens for the Ident LightningBolt GSAP sproing physics.
 *
 * All transform motion is owned exclusively by GSAP timelines (zero CSS keyframes).
 */
const IDENT_BOLT_SPROING = {
  transformOrigin: '50% 62%',
  entrance: {
    from: { scaleX: 0.72, scaleY: 1.28, rotation: -12, y: -22 },
    squash: { scaleX: 1.24, scaleY: 0.78, rotation: 7, y: 8, duration: 0.09, ease: 'power2.in' },
    rebound: {
      scaleX: 1,
      scaleY: 1,
      rotation: 0,
      y: 0,
      duration: 0.92,
      ease: 'elastic.out(1.35, 0.28)',
    },
  },
  idle: {
    repeatDelay: 2.8,
    squash: { scaleX: 1.14, scaleY: 0.86, rotation: -4, y: 4, duration: 0.07, ease: 'power2.out' },
    rebound: {
      scaleX: 1,
      scaleY: 1,
      rotation: 0,
      y: 0,
      duration: 0.78,
      ease: 'elastic.out(1.3, 0.3)',
    },
  },
  hover: {
    squash: { scaleX: 1.12, scaleY: 0.88, rotation: 5, y: 2, duration: 0.06, ease: 'power2.out' },
    rebound: {
      scaleX: 1.05,
      scaleY: 1.05,
      rotation: -3,
      y: -4,
      duration: 0.62,
      ease: 'elastic.out(1.35, 0.34)',
    },
  },
  press: {
    scaleX: 1.18,
    scaleY: 0.8,
    rotation: -6,
    y: 6,
    duration: 0.065,
    ease: 'power2.out',
  },
  boing: {
    squash: { scaleX: 1.22, scaleY: 0.76, rotation: 9, y: 8, duration: 0.06, ease: 'power2.out' },
    rebound: {
      scaleX: 1.05,
      scaleY: 1.05,
      rotation: 0,
      y: -2,
      duration: 0.85,
      ease: 'elastic.out(1.45, 0.26)',
    },
  },
  rest: {
    scaleX: 1,
    scaleY: 1,
    rotation: 0,
    y: 0,
    duration: 0.45,
    ease: 'elastic.out(1.05, 0.45)',
  },
} as const;

const SR_ONLY_STYLE: CSSProperties = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  padding: 0,
  margin: '-1px',
  overflow: 'hidden',
  clip: 'rect(0, 0, 0, 0)',
  whiteSpace: 'nowrap',
  border: 0,
};

function renderSplitWords(
  words: string[],
  startWordIndex: number,
  globalIndexRef: { current: number },
  charColor: string = '#FFFFFF',
) {
  return words.map((word, offset) => {
    const wordIndex = startWordIndex + offset;
    return (
      <span
        key={`${word}-${wordIndex}`}
        data-ident-word={wordIndex}
        style={{
          display: 'inline-flex',
          whiteSpace: 'nowrap',
        }}
      >
        {Array.from(word).map((char, charIndex) => {
          const totalIndex = globalIndexRef.current++;
          return (
            <IdentChar
              key={`${wordIndex}-${charIndex}`}
              char={char}
              charIndex={charIndex}
              wordIndex={wordIndex}
              totalIndex={totalIndex}
              color={charColor}
            />
          );
        })}
      </span>
    );
  });
}

/**
 * Modern Flash Ident MovieClip.
 *
 * Brand ident featuring a GSAP sproing-animated lightning bolt and split
 * wordmark arranged in a unified square lockup with layered kinetic character elements.
 */
export function Ident({
  width = '100%',
  height = '100%',
  headline = 'Modern Flash',
  autoPlay = true,
  loop = true,
  speed = 1,
  background = 'sky',
  onComplete,
  className,
  style,
}: IdentProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const boltRef = useRef<HTMLButtonElement | null>(null);
  const idleTimelineRef = useRef<gsap.core.Timeline | null>(null);
  const isHoveredRef = useRef(false);

  const { leadingWords, trailingWords } = useMemo(() => {
    const tokens = headline.trim().split(/\s+/).filter(Boolean);
    if (tokens.length <= 1) {
      return { leadingWords: [] as string[], trailingWords: tokens };
    }
    const splitPoint = Math.floor(tokens.length / 2);
    return {
      leadingWords: tokens.slice(0, splitPoint),
      trailingWords: tokens.slice(splitPoint),
    };
  }, [headline]);

  const stopIdleLoop = useCallback(() => {
    if (idleTimelineRef.current) {
      idleTimelineRef.current.kill();
      idleTimelineRef.current = null;
    }
  }, []);

  const startIdleLoop = useCallback(() => {
    const el = boltRef.current;
    if (!el || !loop || prefersReducedMotion()) return;
    stopIdleLoop();

    const { idle, transformOrigin } = IDENT_BOLT_SPROING;
    const tl = gsap.timeline({
      repeat: -1,
      repeatDelay: idle.repeatDelay,
      delay: idle.repeatDelay,
    });
    tl.timeScale(speed);
    tl.to(el, { ...idle.squash, transformOrigin }).to(el, { ...idle.rebound, transformOrigin });
    idleTimelineRef.current = tl;
  }, [loop, speed, stopIdleLoop]);

  useEffect(() => {
    const el = boltRef.current;
    if (!el) return undefined;
    const charNodes = sectionRef.current?.querySelectorAll<HTMLElement>(
      '[data-movieclip="ident-char"]',
    );

    const ctx = gsap.context(() => {
      if (prefersReducedMotion() || !autoPlay) {
        gsap.set(el, {
          scaleX: 1,
          scaleY: 1,
          rotation: 0,
          y: 0,
          transformOrigin: IDENT_BOLT_SPROING.transformOrigin,
        });
        if (charNodes && charNodes.length > 0) {
          gsap.set(charNodes, {
            opacity: 1,
            scale: 1,
            y: 0,
            rotation: 0,
          });
        }
        onComplete?.();
        if (loop && !prefersReducedMotion()) {
          startIdleLoop();
        }
        return;
      }

      const { entrance, transformOrigin } = IDENT_BOLT_SPROING;
      gsap.set(el, { ...entrance.from, transformOrigin });

      if (charNodes && charNodes.length > 0) {
        gsap.set(charNodes, {
          opacity: 0,
          scale: 0.3,
          y: (i) => (i % 2 === 0 ? -14 : 14),
          rotation: (i) => (i % 2 === 0 ? -8 : 8),
        });
      }

      const tl = gsap.timeline({
        onComplete: () => {
          onComplete?.();
          if (loop && !isHoveredRef.current) {
            startIdleLoop();
          }
        },
      });
      tl.timeScale(speed);
      tl.to(el, { ...entrance.squash, transformOrigin }).to(el, {
        ...entrance.rebound,
        transformOrigin,
      });

      if (charNodes && charNodes.length > 0) {
        tl.to(
          charNodes,
          {
            opacity: 1,
            scale: 1,
            y: 0,
            rotation: 0,
            duration: 0.44,
            stagger: 0.035,
            ease: 'back.out(2.2)',
          },
          0.16,
        );
      }
    }, sectionRef);

    return () => {
      stopIdleLoop();
      ctx.revert();
    };
  }, [autoPlay, loop, speed, onComplete, startIdleLoop, stopIdleLoop]);

  const handleBoltEnter = useCallback(() => {
    isHoveredRef.current = true;
    const el = boltRef.current;
    if (!el || prefersReducedMotion()) return;
    stopIdleLoop();
    gsap.killTweensOf(el);

    const { hover, transformOrigin } = IDENT_BOLT_SPROING;
    const tl = gsap.timeline();
    tl.timeScale(speed);
    tl.to(el, { ...hover.squash, transformOrigin }).to(el, { ...hover.rebound, transformOrigin });

    const charNodes = sectionRef.current?.querySelectorAll<HTMLElement>(
      '[data-movieclip="ident-char"]',
    );
    if (charNodes && charNodes.length > 0) {
      gsap.to(charNodes, {
        scale: 1.08,
        duration: 0.16,
        stagger: 0.015,
        yoyo: true,
        repeat: 1,
        ease: 'power1.out',
      });
    }
  }, [speed, stopIdleLoop]);

  const handleBoltDown = useCallback(() => {
    const el = boltRef.current;
    if (!el || prefersReducedMotion()) return;
    stopIdleLoop();
    gsap.killTweensOf(el);

    const { press, transformOrigin } = IDENT_BOLT_SPROING;
    gsap.to(el, { ...press, transformOrigin });

    const charNodes = sectionRef.current?.querySelectorAll<HTMLElement>(
      '[data-movieclip="ident-char"]',
    );
    if (charNodes && charNodes.length > 0) {
      gsap.to(charNodes, { y: 2, scale: 0.95, duration: 0.06 });
    }
  }, [stopIdleLoop]);

  const handleBoltClick = useCallback(() => {
    const el = boltRef.current;
    if (!el || prefersReducedMotion()) return;
    stopIdleLoop();
    gsap.killTweensOf(el);

    const { boing, rest, transformOrigin } = IDENT_BOLT_SPROING;
    const target = isHoveredRef.current
      ? boing.rebound
      : { ...boing.rebound, scaleX: rest.scaleX, scaleY: rest.scaleY, y: rest.y };

    const tl = gsap.timeline({
      onComplete: () => {
        if (!isHoveredRef.current && loop) {
          startIdleLoop();
        }
      },
    });
    tl.timeScale(speed);
    tl.to(el, { ...boing.squash, transformOrigin }).to(el, { ...target, transformOrigin });

    const charNodes = sectionRef.current?.querySelectorAll<HTMLElement>(
      '[data-movieclip="ident-char"]',
    );
    if (charNodes && charNodes.length > 0) {
      tl.to(
        charNodes,
        {
          y: -10,
          duration: 0.1,
          stagger: {
            each: 0.02,
            from: 'center',
          },
          yoyo: true,
          repeat: 1,
          ease: 'power2.out',
        },
        0.04,
      );
    }
  }, [loop, speed, startIdleLoop, stopIdleLoop]);

  const handleBoltLeave = useCallback(() => {
    isHoveredRef.current = false;
    const el = boltRef.current;
    if (!el || prefersReducedMotion()) return;
    gsap.killTweensOf(el);

    const { rest, transformOrigin } = IDENT_BOLT_SPROING;
    gsap.to(el, {
      ...rest,
      transformOrigin,
      onComplete: () => {
        if (loop && !isHoveredRef.current) {
          startIdleLoop();
        }
      },
    });

    const charNodes = sectionRef.current?.querySelectorAll<HTMLElement>(
      '[data-movieclip="ident-char"]',
    );
    if (charNodes && charNodes.length > 0) {
      gsap.to(charNodes, {
        scale: 1,
        y: 0,
        rotation: 0,
        duration: 0.22,
        ease: 'power2.out',
      });
    }
  }, [loop, startIdleLoop]);

  const hasLeading = leadingWords.length > 0;
  const globalIndexRef = { current: 0 };

  return (
    <section
      ref={sectionRef}
      aria-label="Modern Flash Ident"
      data-movieclip="ident"
      data-ident-layout="square"
      className={`flash-ident ${className ?? ''}`.trim()}
      style={{
        position: 'relative',
        width,
        height,
        minHeight: '220px',
        containerType: 'size',
        overflow: 'hidden',
        color: '#FFFFFF',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'clamp(12px, 4cqmin, 40px)',
        boxSizing: 'border-box',
        userSelect: 'none',
        fontFamily: PIXEL_FONT_FAMILY,
        ...style,
      }}
    >
      {background === 'sky' ? (
        <Sky />
      ) : background && background !== 'none' ? (
        background
      ) : null}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Press+Start+2P&family=Silkscreen:wght@400;700&display=swap');
        .flash-ident [data-movieclip="ident-char"] {
          image-rendering: pixelated;
          -webkit-font-smoothing: none;
          -moz-osx-font-smoothing: grayscale;
        }
      `}</style>
      <h1 style={SR_ONLY_STYLE}>{headline}</h1>

      <div
        data-ident-lockup="square"
        style={{
          position: 'relative',
          width: 'min(92cqw, 92cqh)',
          height: 'min(92cqw, 92cqh)',
          aspectRatio: '1 / 1',
          containerType: 'size',
          display: 'grid',
          placeItems: 'center',
        }}
      >
        <button
          ref={boltRef}
          type="button"
          aria-label="Sproing lightning bolt"
          data-ident-bolt="true"
          onPointerEnter={handleBoltEnter}
          onPointerDown={handleBoltDown}
          onPointerLeave={handleBoltLeave}
          onClick={handleBoltClick}
          style={{
            gridArea: '1 / 1',
            alignSelf: 'center',
            justifySelf: 'center',
            appearance: 'none',
            background: 'transparent',
            border: 0,
            padding: 0,
            margin: 0,
            minWidth: '44px',
            minHeight: '44px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            willChange: 'transform',
            zIndex: 1,
          }}
        >
          <LightningBolt
            color="#FCFF20"
            frontColor="#FFFFFF"
            backColor="#1E293B"
            strokeColor="#000000"
            aria-hidden="true"
            style={{
              display: 'block',
              height: 'clamp(140px, 84cqw, 720px)',
              width: 'auto',
              pointerEvents: 'none',
              filter: 'drop-shadow(0 0 24px rgba(252, 255, 32, 0.22))',
            }}
          />
        </button>

        <div
          aria-hidden="true"
          data-ident-wordmark="true"
          style={{
            gridArea: '1 / 1',
            alignSelf: 'center',
            justifySelf: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 'clamp(4px, 1.6cqw, 12px)',
            transform: 'translateY(calc(clamp(140px, 84cqw, 720px) * 0.155))',
            pointerEvents: 'none',
            zIndex: 2,
          }}
        >
          {hasLeading ? (
            <div
              data-ident-tier="leading"
              style={{
                display: 'flex',
                flexWrap: 'nowrap',
                gap: '0.18em',
                fontSize: 'clamp(23px, 10cqw, 76px)',
                fontWeight: 700,
                lineHeight: 1,
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
                color: '#FFFFFF',
                textShadow:
                  '-3px -3px 0px rgba(0, 0, 0, 0.95), 3px 3px 0px rgba(0, 0, 0, 0.95), 0 0 20px rgba(255, 255, 255, 0.25)',
                pointerEvents: 'none',
              }}
            >
              {renderSplitWords(leadingWords, 0, globalIndexRef, '#FFFFFF')}
            </div>
          ) : null}

          <div
            data-ident-tier="trailing"
            style={{
              display: 'flex',
              flexWrap: 'nowrap',
              gap: '0.18em',
              fontSize: 'clamp(26px, 11.5cqw, 88px)',
              fontWeight: 700,
              lineHeight: 1,
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
              color: '#FFFFFF',
              textShadow:
                '-3px -3px 0px rgba(0, 0, 0, 0.95), 3px 3px 0px rgba(0, 0, 0, 0.95), 0 0 20px rgba(255, 255, 255, 0.25)',
              pointerEvents: 'none',
              zIndex: 3,
            }}
          >
            {renderSplitWords(trailingWords, leadingWords.length, globalIndexRef, '#FFFFFF')}
          </div>
        </div>
      </div>
    </section>
  );
}

export default Ident;
