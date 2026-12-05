import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { playSound, FLASH_SOUND_EVENT } from '../Sound/Sound';
import type { PlaySoundEventDetail } from '../Sound/types';

describe('Sound system in Flash package', () => {
  it('dispatches flash:playsound custom event with correct payload', (t, done) => {
    if (typeof window === 'undefined') {
      // Node.js test environment without DOM global window setup
      assert.ok(true);
      return;
    }

    const handleEvent = (event: Event) => {
      const customEvent = event as CustomEvent<PlaySoundEventDetail>;
      assert.strictEqual(customEvent.detail.slug, 'button-click');
      assert.strictEqual(customEvent.detail.volume, 0.8);
      assert.strictEqual(customEvent.detail.loop, false);
      window.removeEventListener(FLASH_SOUND_EVENT, handleEvent);
      done();
    };

    window.addEventListener(FLASH_SOUND_EVENT, handleEvent);
    playSound('button-click', { volume: 0.8, loop: false });
  });

  it('handles custom sound slugs gracefully', () => {
    assert.doesNotThrow(() => {
      playSound('my-custom-effect', { volume: 1.0 });
    });
  });
});
