'use client';

import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { gsap } from 'gsap';
import { Stage } from './Stage';
import { Logo } from './MovieClips/Logo';
import { Pingpongball } from './MovieClips/Pingpongball';
import { NXLoader } from './MovieClips/NXLoader';
import { SpriteMC } from './MovieClips/Sprite/SpriteMC';
import { Blackjack } from './MovieClips/Blackjack';
import { Ident } from './MovieClips/Ident';
import { Govmint } from './MovieClips/Govmint';
import { Goldlabel } from './MovieClips/Goldlabel';
import { TraceMC } from './MovieClips/Trace';
import { getActionScript, corkScrew } from './ActionScript';
import type { FlashHandle, FlashProps } from './types';

export type { FlashHandle, FlashProps } from './types';

export const Flash = forwardRef<FlashHandle, FlashProps>(function Flash(
  {
    movie,
    width = '100%',
    height = '100%',
    color = 'transparent',
    loop = false,
    autoPlay = true,
    debug = false,
    className,
    style,
  },
  ref,
) {
  const targetRef = useRef<HTMLDivElement | null>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const selectedActionScript = getActionScript(movie);

  useEffect(() => {
    const target = targetRef.current;
    if (!target || !selectedActionScript) {
      return;
    }

    const tl = selectedActionScript({
      target,
      loop,
    });

    timelineRef.current = tl;

    if (autoPlay) {
      tl.play();
    } else {
      tl.pause(0);
    }

    return () => {
      tl.kill();
      timelineRef.current = null;
      gsap.set(target, { clearProps: 'transform,opacity' });
    };
  }, [autoPlay, loop, movie, selectedActionScript]);

  useImperativeHandle(ref, () => ({
    play: () => {
      timelineRef.current?.play();
    },
    pause: () => {
      timelineRef.current?.pause();
    },
    restart: () => {
      timelineRef.current?.restart();
    },
    corkScrew: (direction = 'in', options) => {
      if (!targetRef.current) return null;
      timelineRef.current?.kill();
      const tl = corkScrew(targetRef.current, direction, options);
      timelineRef.current = tl;
      return tl;
    },
    corkscrew: (direction = 'in', options) => {
      if (!targetRef.current) return null;
      timelineRef.current?.kill();
      const tl = corkScrew(targetRef.current, direction, options);
      timelineRef.current = tl;
      return tl;
    },
  }));

  const renderMovieClip = () => {
    if (movie === 'nx') {
      return <Logo text="NX°" size={36} color="#f59e0b" />;
    }
    if (movie === 'logo') {
      return <Logo text="NX°" size={36} color="#f59e0b" />;
    }
    if (movie === 'pingpong') {
      return <Pingpongball />;
    }
    if (movie === 'loading' || movie === 'NXLoading') {
      return <NXLoader width={width} height={height} />;
    }
    if (movie === 'sprite' || movie === 'sprite-demo') {
      return <SpriteMC size={64} direction="E" moving />;
    }
    if (movie === 'blackjack') {
      return <Blackjack width={width} height={height} />;
    }
    if (movie === 'ident' || movie === 'Ident') {
      return <Ident loop={loop} autoPlay={autoPlay} />;
    }
    if (movie === 'govmint' || movie === 'Govmint') {
      return <Govmint loop={loop} autoPlay={autoPlay} />;
    }
    if (movie === 'goldlabel' || movie === 'Goldlabel') {
      return <Goldlabel loop={loop} autoPlay={autoPlay} />;
    }
    return null;
  };

  return (
    <Stage width={width} height={height} color={color} className={className} style={style}>
      <div
        data-flash-movie={movie}
        data-flash-loop={String(loop)}
        aria-label={`Flash movie: ${movie}`}
        style={{
          width: '100%',
          height: '100%',
          display: 'block',
          position: 'relative',
        }}
      >
        {selectedActionScript ? (
          <div
            ref={targetRef}
            data-direction={movie === 'sprite' || movie === 'sprite-demo' ? 'E' : undefined}
            data-moving={movie === 'sprite' || movie === 'sprite-demo' ? 'true' : undefined}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {renderMovieClip()}
          </div>
        ) : (
          <div
            ref={targetRef}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {renderMovieClip()}
          </div>
        )}
        <TraceMC movie={movie} active={debug} />
      </div>
    </Stage>
  );
});

export default Flash;
