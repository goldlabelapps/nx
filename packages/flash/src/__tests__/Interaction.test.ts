import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  FLASH_KEYSTROKE_EVENT,
  FLASH_TAP_EVENT,
  dispatchKeyStroke,
  dispatchTap,
  isInputElement,
  attachKeyStrokeListener,
  attachTapListener,
} from '../Interaction';
import type { KeyStrokeEventDetail, TapEventDetail } from '../Interaction/types';

describe('Flash Interaction System', () => {
  it('exposes correct event name constants', () => {
    assert.strictEqual(FLASH_KEYSTROKE_EVENT, 'flash:keystroke');
    assert.strictEqual(FLASH_TAP_EVENT, 'flash:tap');
  });

  it('correctly identifies interactive input elements', () => {
    assert.strictEqual(isInputElement(null), false);
    assert.strictEqual(isInputElement({} as EventTarget), false);
    assert.strictEqual(isInputElement({ tagName: 'DIV' } as unknown as EventTarget), false);
    assert.strictEqual(isInputElement({ tagName: 'input' } as unknown as EventTarget), true);
    assert.strictEqual(isInputElement({ tagName: 'TEXTAREA' } as unknown as EventTarget), true);
    assert.strictEqual(isInputElement({ tagName: 'select' } as unknown as EventTarget), true);
    assert.strictEqual(isInputElement({ isContentEditable: true } as unknown as EventTarget), true);
  });

  it('dispatches flash:keystroke event with normalised payload', (_t, done) => {
    if (typeof window === 'undefined') {
      // In non-DOM testing environment, dispatchKeyStroke handles SSR safely
      assert.doesNotThrow(() => {
        dispatchKeyStroke({ key: 'Escape', code: 'Escape' });
      });
      return;
    }

    const handler = (e: Event) => {
      const customEvent = e as CustomEvent<KeyStrokeEventDetail>;
      assert.strictEqual(customEvent.detail.key, 'Escape');
      assert.strictEqual(customEvent.detail.code, 'Escape');
      assert.strictEqual(customEvent.detail.type, 'keydown');
      window.removeEventListener(FLASH_KEYSTROKE_EVENT, handler);
      done();
    };

    window.addEventListener(FLASH_KEYSTROKE_EVENT, handler);
    dispatchKeyStroke({ key: 'Escape', code: 'Escape', type: 'keydown' });
  });

  it('dispatches flash:tap event with viewport coordinate details', (_t, done) => {
    if (typeof window === 'undefined') {
      // In non-DOM testing environment, dispatchTap handles SSR safely
      assert.doesNotThrow(() => {
        dispatchTap({ clientX: 200, clientY: 150 });
      });
      return;
    }

    const handler = (e: Event) => {
      const customEvent = e as CustomEvent<TapEventDetail>;
      assert.strictEqual(customEvent.detail.clientX, 120);
      assert.strictEqual(customEvent.detail.clientY, 80);
      assert.strictEqual(customEvent.detail.x, 120);
      assert.strictEqual(customEvent.detail.y, 80);
      window.removeEventListener(FLASH_TAP_EVENT, handler);
      done();
    };

    window.addEventListener(FLASH_TAP_EVENT, handler);
    dispatchTap({ clientX: 120, clientY: 80, x: 120, y: 80 });
  });

  it('handles attachKeyStrokeListener and attachTapListener cleanly in SSR', () => {
    const detachKey = attachKeyStrokeListener();
    const detachTap = attachTapListener();
    assert.strictEqual(typeof detachKey, 'function');
    assert.strictEqual(typeof detachTap, 'function');
    assert.doesNotThrow(() => {
      detachKey();
      detachTap();
    });
  });
});
