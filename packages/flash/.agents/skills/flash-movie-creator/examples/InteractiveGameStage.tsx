'use client';

import React, { useState } from 'react';
import {
  Stage,
  BlingText,
  CharacterAvatar,
  fireConfetti,
  SoundWrapper,
  playSound,
} from '@goldlabelapps/flash';

export interface InteractiveGameStageProps {
  initialScore?: number;
}

/**
 * Interactive Stage example showcasing decoupled audio dispatch,
 * avatar MovieClips, and particle explosions.
 */
export function InteractiveGameStage({ initialScore = 0 }: InteractiveGameStageProps) {
  const [score, setScore] = useState(initialScore);
  const [levelUp, setLevelUp] = useState(false);

  const handleScorePoint = () => {
    const nextScore = score + 100;
    setScore(nextScore);

    // Audio cue via decoupled dispatcher
    playSound('button-click', { volume: 0.6 });

    if (nextScore >= 500 && !levelUp) {
      setLevelUp(true);
      playSound('confirm', { volume: 0.9 });
      fireConfetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.6 },
      });
    }
  };

  const handleReset = () => {
    setScore(0);
    setLevelUp(false);
    playSound('toggle', { volume: 0.5 });
  };

  return (
    <SoundWrapper basePath="/audio" preload>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
        <Stage width={500} height={320} color="#1e1e2f">
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: 24,
              boxSizing: 'border-box',
            }}
          >
            {levelUp ? (
              <BlingText
                text="LEVEL COMPLETE!"
                fontSize="2rem"
                textColor="#facc15"
                shineColor="#ffffff"
                speed={1.5}
                loop
              />
            ) : (
              <h2 style={{ color: '#94a3b8', margin: 0, fontSize: '1.25rem', fontFamily: 'sans-serif' }}>
                CURRENT SCORE: {score}
              </h2>
            )}

            <div style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
              <CharacterAvatar character="dapper" size={72} />
              <CharacterAvatar character="rocker" size={72} />
              <CharacterAvatar character="hipster" size={72} />
            </div>

            <div style={{ display: 'flex', gap: 12 }}>
              <button
                onClick={handleScorePoint}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#10b981',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: 6,
                  cursor: 'pointer',
                  fontWeight: 600,
                }}
              >
                +100 Points
              </button>
              <button
                onClick={handleReset}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#475569',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: 6,
                  cursor: 'pointer',
                  fontWeight: 600,
                }}
              >
                Reset
              </button>
            </div>
          </div>
        </Stage>
      </div>
    </SoundWrapper>
  );
}

export default InteractiveGameStage;
