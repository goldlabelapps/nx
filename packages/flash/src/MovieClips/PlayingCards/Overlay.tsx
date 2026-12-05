import React, { useEffect, useState } from 'react';
import { CardSingle } from './CardSingle';
import { flipCard, moveTo } from './animation';
import type { CardData } from './types';
import { getShuffledDeck } from './utils';

export interface OverlayProps {
  children?: React.ReactNode;
}

export const Overlay: React.FC<OverlayProps> = ({ children }) => {
  const [shoe, setShoe] = useState<CardData[] | null>(null);
  const [inPlay, setInPlay] = useState<CardData[]>([]);
  const [nextAction, setNextAction] = useState({
    key: 'dealHand',
    value: 'Deal Player Hand',
  });
  const [actionDisabled, setActionDisabled] = useState(false);

  useEffect(() => {
    if (!shoe) {
      setShoe(getShuffledDeck());
    }
  }, [shoe]);

  const initHandCards = () => {
    setTimeout(() => {
      moveTo('initCard', `#${inPlay[0].id}`);
      moveTo('dealFirst', `#${inPlay[0].id}`);
      flipCard('setToHidden', `#${inPlay[0].id}-card-face`);
      setTimeout(() => {
        flipCard('show', `#${inPlay[0].id}-card-face`);
      }, 500);
      flipCard('hide', `#${inPlay[0].id}-card-back`);

      setTimeout(() => {
        moveTo('initCard', `#${inPlay[1].id}`);
        moveTo('dealSecond', `#${inPlay[1].id}`, () => setActionDisabled(false));
        flipCard('setToHidden', `#${inPlay[1].id}-card-face`);
        flipCard('hide', `#${inPlay[1].id}-card-back`);
        setTimeout(() => {
          flipCard('show', `#${inPlay[1].id}-card-face`);
        }, 500);
      }, 750);
    }, 100);
  };

  const initFlop = () => {
    setTimeout(() => {
      moveTo('initCard', `#${inPlay[2].id}`);
      moveTo('dealFlopFirst', `#${inPlay[2].id}`);
      flipCard('setToHidden', `#${inPlay[2].id}-card-face`);
      flipCard('hide', `#${inPlay[2].id}-card-back`);
      setTimeout(() => {
        flipCard('show', `#${inPlay[2].id}-card-face`);
      }, 500);
      setTimeout(() => {
        moveTo('initCard', `#${inPlay[3].id}`);
        moveTo('dealFlopSecond', `#${inPlay[3].id}`);
        flipCard('setToHidden', `#${inPlay[3].id}-card-face`);
        flipCard('hide', `#${inPlay[3].id}-card-back`);
        setTimeout(() => {
          flipCard('show', `#${inPlay[3].id}-card-face`);
        }, 500);
        setTimeout(() => {
          moveTo('initCard', `#${inPlay[4].id}`);
          moveTo('dealFlopThird', `#${inPlay[4].id}`, () => setActionDisabled(false));
          flipCard('setToHidden', `#${inPlay[4].id}-card-face`);
          flipCard('hide', `#${inPlay[4].id}-card-back`);
          setTimeout(() => {
            flipCard('show', `#${inPlay[4].id}-card-face`);
          }, 500);
        }, 750);
      }, 750);
    }, 100);
  };

  const initRivers = () => {
    setTimeout(() => {
      moveTo('initCard', `#${inPlay[5].id}`);
      moveTo('dealRiverFirst', `#${inPlay[5].id}`);
      flipCard('setToHidden', `#${inPlay[5].id}-card-face`);
      flipCard('hide', `#${inPlay[5].id}-card-back`);
      flipCard('show', `#${inPlay[5].id}-card-face`);
      setTimeout(() => {
        moveTo('initCard', `#${inPlay[6].id}`);
        moveTo('dealRiverSecond', `#${inPlay[6].id}`, () => setActionDisabled(false));
        flipCard('setToHidden', `#${inPlay[6].id}-card-face`);
        flipCard('hide', `#${inPlay[6].id}-card-back`);
        setTimeout(() => {
          flipCard('show', `#${inPlay[6].id}-card-face`);
        }, 500);
      }, 750);
    }, 100);
  };

  const muckCards = () => {
    for (let i = 0; i < inPlay.length; i++) {
      flipCard('hide', `#${inPlay[i].id}-card-face`);
      setTimeout(() => {
        moveTo('muckCard', `#${inPlay[i].id}`, () => setActionDisabled(false));
        setTimeout(() => {
          flipCard('show', `#${inPlay[i].id}-card-back`);
        }, 400);
      }, 100 * i);
    }
  };

  const handleAction = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!shoe) return;

    if (nextAction.key === 'dealHand') {
      const currentDeck = [...shoe];
      const drawnCards = [
        currentDeck.pop()!,
        currentDeck.pop()!,
        currentDeck.pop()!,
        currentDeck.pop()!,
        currentDeck.pop()!,
        currentDeck.pop()!,
        currentDeck.pop()!,
      ];
      setShoe(currentDeck);
      const newInPlay = [...inPlay, ...drawnCards];
      setInPlay(newInPlay);
      setNextAction({ key: 'initFlop', value: 'Deal Flop' });
      initHandCards();
      setActionDisabled(true);
    } else if (nextAction.key === 'initFlop') {
      setNextAction({ key: 'initRiver', value: 'Deal Rivers' });
      initFlop();
      setActionDisabled(true);
    } else if (nextAction.key === 'initRiver') {
      setNextAction({ key: 'nextHand', value: 'Next Hand' });
      initRivers();
      setActionDisabled(true);
    } else if (nextAction.key === 'nextHand') {
      setNextAction({ key: 'dealHand', value: 'Deal Player Hand' });
      muckCards();
      setActionDisabled(true);
    }
  };

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '12px 24px',
          background: '#212121',
          color: '#ffffff',
          boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
          zIndex: 30,
        }}
      >
        <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 500 }}>
          Overlay onto anything
        </h2>
        <button
          disabled={actionDisabled}
          onClick={handleAction}
          style={{
            padding: '8px 16px',
            backgroundColor: actionDisabled ? '#757575' : '#f50057',
            color: '#fff',
            border: 'none',
            borderRadius: 4,
            cursor: actionDisabled ? 'not-allowed' : 'pointer',
            fontWeight: 600,
          }}
        >
          {nextAction.value}
        </button>
      </header>

      <main
        style={{
          position: 'relative',
          height: 'calc(100vh - 65px)',
          overflow: 'hidden',
        }}
      >
        <div style={{ position: 'relative', left: 0, top: 0, zIndex: 20 }}>
          {inPlay.map((item, i) => (
            <CardSingle
              key={`card_${i}`}
              id={item.id ?? `card_${i}`}
              card={{
                suit: item.suit,
                rank: item.rank,
                backColor: '#1A1919',
                color: item.suit === 'D' || item.suit === 'H' ? '#D33E43' : '#1A1919',
              }}
            />
          ))}
        </div>
        <div style={{ position: 'absolute', inset: 0, zIndex: 10 }}>
          {children}
        </div>
      </main>
    </div>
  );
};

export default Overlay;
