import { useEffect, useRef, type CSSProperties, type FC } from 'react';
import { gsap } from 'gsap';
import { Crown } from './Crown';
import { prefersReducedMotion } from '../../themes/apple/sproing';
import type { GovmintProps } from './types';

/**
 * Govmint Flash MovieClip
 *
 * Vector-orchestrated government clearance portal banner with Tudor Crown heraldry
 * and repository call to action.
 */
export const Govmint: FC<GovmintProps> = ({
  width = '100%',
  height = '100%',
  ctaLabel = 'Repository',
  href = 'https://github.com/goldlabelapps/government-standard',
  target = '_blank',
  autoPlay = true,
  loop = true,
  speed = 1,
  onComplete,
  className,
  style,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const crownWrapperRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);
  const sheenBarRef = useRef<HTMLDivElement>(null);
  const sparkleRef = useRef<SVGSVGElement>(null);
  const ctaWrapperRef = useRef<HTMLDivElement>(null);
  const ctaBtnRef = useRef<HTMLAnchorElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const crownWrapper = crownWrapperRef.current;
    const sheen = sheenRef.current;
    const sheenBar = sheenBarRef.current;
    const sparkle = sparkleRef.current;
    const ctaWrapper = ctaWrapperRef.current;

    if (!container || !crownWrapper || !ctaWrapper) {
      return;
    }

    if (prefersReducedMotion()) {
      gsap.set(crownWrapper, { opacity: 1, scale: 1, y: 0, rotation: 0 });
      gsap.set(ctaWrapper, { opacity: 1, scale: 1, y: 0 });
      if (sheen) gsap.set(sheen, { opacity: 0 });
      if (sparkle) gsap.set(sparkle, { opacity: 0 });
      onComplete?.();
      return;
    }

    // Master GSAP timeline
    const tl = gsap.timeline({
      paused: !autoPlay,
      repeat: loop ? -1 : 0,
      repeatDelay: 2.5,
      onComplete: () => {
        onComplete?.();
      },
    });

    tl.timeScale(speed);

    // Initial state: Crown drops straight into its bounce without delay; CTA held off-screen below
    gsap.set(crownWrapper, {
      opacity: 0,
      scale: 1.45,
      y: -36,
      transformOrigin: '50% 85%',
    });
    gsap.set(ctaWrapper, {
      opacity: 0,
      y: 180,
      scale: 0.92,
    });
    if (sheen) {
      gsap.set(sheen, { opacity: 0 });
    }
    if (sheenBar) {
      gsap.set(sheenBar, { xPercent: -220 });
    }
    if (sparkle) {
      gsap.set(sparkle, { scale: 0, rotation: -45, opacity: 0 });
    }

    // 1. Immediate entrance straight into the bounce (no delay, no pre-animation)
    tl.to(crownWrapper, {
      opacity: 1,
      scale: 1,
      y: 0,
      duration: 0.16,
      ease: 'power2.in',
    });

    // 2. The bounce impact: Squash on base
    tl.to(crownWrapper, {
      scaleX: 1.44,
      scaleY: 0.62,
      y: 10,
      duration: 0.08,
      ease: 'power2.out',
    });

    // 3. Elastic Rebound overshoot
    tl.to(crownWrapper, {
      scaleX: 0.88,
      scaleY: 1.16,
      y: -14,
      duration: 0.16,
      ease: 'power1.out',
    });

    // 4. Elastic settle to standard resting geometry
    tl.to(crownWrapper, {
      scaleX: 1,
      scaleY: 1,
      y: 0,
      duration: 0.65,
      ease: 'elastic.out(1.4, 0.28)',
    });

    // 5. Flash Sheen wipe diagonally across the crown
    if (sheen && sheenBar) {
      tl.to(
        sheen,
        {
          opacity: 1,
          duration: 0.04,
        },
        '-=0.35',
      )
        .to(
          sheenBar,
          {
            xPercent: 320,
            duration: 0.5,
            ease: 'power2.inOut',
          },
          '<',
        )
        .to(
          sheen,
          {
            opacity: 0,
            duration: 0.08,
          },
          '-=0.08',
        );
    }

    // 6. Vector sparkle star glints at the top cross of the crown
    if (sparkle) {
      tl.to(
        sparkle,
        {
          opacity: 1,
          scale: 1.35,
          rotation: 45,
          duration: 0.2,
          ease: 'back.out(2)',
        },
        '-=0.22',
      ).to(sparkle, {
        opacity: 0,
        scale: 0,
        rotation: 90,
        duration: 0.18,
        ease: 'power2.in',
      });
    }

    // 7. Crown floats upward into optical lockup position as the CTA launches in
    tl.to(
      crownWrapper,
      {
        y: -6,
        duration: 0.6,
        ease: 'power2.out',
      },
      '+=0.08',
    );

    // 8. Repo CTA button launches in from off-screen below into center alignment
    tl.to(
      ctaWrapper,
      {
        y: 0,
        opacity: 1,
        scale: 1,
        duration: 0.65,
        ease: 'back.out(1.6)',
      },
      '<+=0.06',
    );

    // 9. Ambient floating loop for the crown while resting
    tl.to(crownWrapper, {
      y: -14,
      duration: 1.8,
      yoyo: true,
      repeat: 1,
      ease: 'sine.inOut',
    });

    // 10. Clean exit transition before loop restart if looping
    if (loop) {
      tl.to(
        ctaWrapper,
        {
          y: 180,
          opacity: 0,
          duration: 0.42,
          ease: 'power2.in',
        },
        '+=3.2',
      );
      tl.to(
        crownWrapper,
        {
          scale: 0.72,
          opacity: 0,
          duration: 0.38,
          ease: 'power2.in',
        },
        '<+=0.08',
      );
    }

    timelineRef.current = tl;

    return () => {
      tl.kill();
      timelineRef.current = null;
    };
  }, [autoPlay, loop, speed, onComplete]);

  const containerStyle: CSSProperties = {
    position: 'relative',
    width: typeof width === 'number' ? `${width}px` : width,
    height: typeof height === 'number' ? `${height}px` : height,
    minHeight: '220px',
    backgroundColor: '#FFFFFF',
    color: '#0B0C0C',
    fontFamily: '"GDS Transport", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    overflow: 'hidden',
    boxSizing: 'border-box',
    border: 'none',
    boxShadow: 'none',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '1.5rem',
    gap: '1.25rem',
    ...style,
  };

  return (
    <div
      ref={containerRef}
      className={`flash-govmint ${className || ''}`}
      style={containerStyle}
      data-movieclip="govmint"
    >
      {/* Background subtle vector grid */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          backgroundImage:
            'linear-gradient(90deg, rgba(11, 12, 12, 0.03) 1px, transparent 1px), linear-gradient(rgba(11, 12, 12, 0.03) 1px, transparent 1px)',
          backgroundSize: '24px 24px, 24px 24px',
          zIndex: 1,
        }}
        aria-hidden="true"
      />

      {/* Heraldic Crown Center-Stage Lockup */}
      <div
        ref={crownWrapperRef}
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 3,
          flexShrink: 0,
          willChange: 'transform, opacity',
        }}
      >
        {/* Heraldic Crown SVG */}
        <Crown size={92} color="#1D70B8" />

        {/* Flash Vector Sheen Sweep Band */}
        <div
          ref={sheenRef}
          style={{
            position: 'absolute',
            inset: '-10% -20%',
            overflow: 'hidden',
            pointerEvents: 'none',
            opacity: 0,
            mixBlendMode: 'screen',
          }}
          aria-hidden="true"
        >
          <div
            ref={sheenBarRef}
            style={{
              position: 'absolute',
              top: '-50%',
              left: '-50%',
              width: '45%',
              height: '200%',
              background: 'linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.85) 50%, transparent 100%)',
              transform: 'rotate(25deg)',
            }}
          />
        </div>

        {/* Flash 4-pointed vector sparkle star on crown cross */}
        <svg
          ref={sparkleRef}
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="#005EA5"
          style={{
            position: 'absolute',
            top: '-6px',
            left: '50%',
            marginLeft: '-12px',
            pointerEvents: 'none',
            opacity: 0,
            transformOrigin: '50% 50%',
          }}
          aria-hidden="true"
        >
          <path d="M12 0 C12 7 12 7 19 12 C12 17 12 17 12 24 C12 17 12 17 5 12 C12 7 12 7 12 0 Z" />
          <circle cx="12" cy="12" r="2.5" fill="#FFFFFF" />
        </svg>
      </div>

      {/* Action CTA Wrapper: Kept off-screen initially, launched in center below crown */}
      <div
        ref={ctaWrapperRef}
        style={{
          zIndex: 3,
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          willChange: 'transform, opacity',
        }}
      >
        <a
          ref={ctaBtnRef}
          href={href}
          target={target}
          rel={target === '_blank' ? 'noopener noreferrer' : undefined}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.65rem',
            padding: '0.8rem 1.6rem',
            minHeight: '44px',
            backgroundColor: '#00703C',
            color: '#FFFFFF',
            fontSize: '1rem',
            fontWeight: 700,
            textDecoration: 'none',
            borderRadius: '2px',
            border: 'none',
            boxShadow: '0 3px 0 #002D18',
            cursor: 'pointer',
            transformOrigin: 'center center',
            transition: 'transform 0.12s ease, background-color 0.15s ease, box-shadow 0.15s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#005A30';
            e.currentTarget.style.transform = 'scale(1.03) translateY(-1px)';
            e.currentTarget.style.boxShadow = '0 4px 0 #002D18';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#00703C';
            e.currentTarget.style.transform = 'scale(1) translateY(0)';
            e.currentTarget.style.boxShadow = '0 3px 0 #002D18';
          }}
          onMouseDown={(e) => {
            e.currentTarget.style.transform = 'scale(0.97) translateY(2px)';
            e.currentTarget.style.boxShadow = '0 1px 0 #002D18';
          }}
          onMouseUp={(e) => {
            e.currentTarget.style.transform = 'scale(1.03) translateY(-1px)';
            e.currentTarget.style.boxShadow = '0 4px 0 #002D18';
          }}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 16 16"
            fill="currentColor"
            aria-hidden="true"
            style={{ flexShrink: 0 }}
          >
            <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
          </svg>
          <span>{ctaLabel}</span>
          <svg
            width="14"
            height="14"
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            style={{ flexShrink: 0 }}
          >
            <path
              d="M6 3L11 8L6 13"
              stroke="#FFFFFF"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </a>
      </div>
    </div>
  );
};

export default Govmint;
