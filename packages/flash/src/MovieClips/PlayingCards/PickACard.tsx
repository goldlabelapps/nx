import React, { useEffect, useState } from 'react';
import { CardSingle } from './CardSingle';
import { moveTo } from './animation';
import type { CardRank, CardSuit } from './types';

export const PickACard: React.FC = () => {
  const [suit, setSuit] = useState<CardSuit>('S');
  const [rank, setRank] = useState<CardRank>('A');
  const [color, setColor] = useState<string>('#212121');

  useEffect(() => {
    moveTo('makeVisible', `#${suit}_${rank}`);
  }, [suit, rank]);

  return (
    <div style={{ width: '100%', minHeight: '100vh', backgroundColor: '#fafafa', color: '#333' }}>
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          padding: '12px 24px',
          background: '#212121',
          color: '#ffffff',
        }}
      >
        <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 500 }}>
          Pick a card, any card...
        </h2>
      </header>

      <div style={{ display: 'flex', padding: 32, gap: 32 }}>
        <div style={{ flex: 1, maxWidth: 320, display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <label htmlFor="rank-select" style={{ fontWeight: 600, fontSize: '0.875rem' }}>
              Rank
            </label>
            <select
              id="rank-select"
              value={rank}
              onChange={(e) => setRank(e.target.value as CardRank)}
              style={{
                padding: '8px 12px',
                borderRadius: 4,
                border: '1px solid #ccc',
                fontSize: '1rem',
              }}
            >
              <option value="A">Ace</option>
              <option value="K">King</option>
              <option value="Q">Queen</option>
              <option value="J">Jack</option>
              <option value="10">10</option>
              <option value="9">9</option>
              <option value="8">8</option>
              <option value="7">7</option>
              <option value="6">6</option>
              <option value="5">5</option>
              <option value="4">4</option>
              <option value="3">3</option>
              <option value="2">2</option>
            </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <label htmlFor="suit-select" style={{ fontWeight: 600, fontSize: '0.875rem' }}>
              Suit
            </label>
            <select
              id="suit-select"
              value={suit}
              onChange={(e) => setSuit(e.target.value as CardSuit)}
              style={{
                padding: '8px 12px',
                borderRadius: 4,
                border: '1px solid #ccc',
                fontSize: '1rem',
              }}
            >
              <option value="S">Spades</option>
              <option value="D">Diamonds</option>
              <option value="C">Clubs</option>
              <option value="H">Hearts</option>
            </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <label htmlFor="color-input" style={{ fontWeight: 600, fontSize: '0.875rem' }}>
              Color
            </label>
            <input
              id="color-input"
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              style={{
                width: 60,
                height: 40,
                border: 'none',
                borderRadius: 4,
                cursor: 'pointer',
              }}
            />
          </div>
        </div>

        <div style={{ flex: 1, position: 'relative', minHeight: 400, display: 'flex', justifyContent: 'center' }}>
          <CardSingle
            id={`${suit}_${rank}`}
            card={{
              suit,
              rank,
              color,
              backColor: '#1A1919',
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default PickACard;
