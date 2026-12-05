import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { getActionScript, registerActionScript } from '../ActionScript/index';
import type { FlashProps, BuiltinMovie } from '../types';

describe('Flash package type safety & registry', () => {
  it('correctly resolves built-in action scripts', () => {
    assert.ok(getActionScript('pingpong'));
    assert.ok(getActionScript('logo'));
    assert.ok(getActionScript('loading'));
    assert.ok(getActionScript('NXLoading'));
    assert.ok(getActionScript('sprite'));
    assert.ok(getActionScript('sprite-demo'));
    assert.ok(getActionScript('blackjack'));
    assert.ok(getActionScript('corkscrew'));
    assert.ok(getActionScript('twist'));
    assert.ok(getActionScript('flipInX'));
    assert.strictEqual(getActionScript('nonexistent-movie'), undefined);
  });

  it('allows registering and retrieving custom ActionScripts', () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const dummyFactory = () => ({} as any);
    registerActionScript('custom-animation', dummyFactory);
    assert.strictEqual(getActionScript('custom-animation'), dummyFactory);
  });

  it('enforces strict FlashProps types', () => {
    const validProps: FlashProps = {
      movie: 'logo' as BuiltinMovie,
      width: 300,
      height: 200,
      color: '#000',
      loop: true,
      autoPlay: false,
      debug: true,
    };
    assert.strictEqual(validProps.movie, 'logo');

    const customMovieProps: FlashProps = {
      movie: 'my-custom-movie',
    };
    assert.strictEqual(customMovieProps.movie, 'my-custom-movie');
  });

  it('exports AdvertOverlay component', async () => {
    const flashIndex = await import('../index');
    assert.ok(flashIndex.AdvertOverlay);
    assert.strictEqual(typeof flashIndex.AdvertOverlay, 'function');
  });

  it('exports and initializes corkscrew ActionScript and asMovieClip', async () => {
    const { corkscrewActionScript, corkScrew, asMovieClip } = await import('../index');
    assert.strictEqual(typeof corkscrewActionScript, 'function');
    assert.strictEqual(typeof corkScrew, 'function');
    assert.strictEqual(typeof asMovieClip, 'function');

    const mockTarget = { style: {}, nodeType: 1 } as unknown as HTMLElement;
    const tl = corkscrewActionScript({ target: mockTarget, direction: 'in' });
    assert.ok(tl);
    assert.strictEqual(typeof tl.to, 'function');

    const mc = asMovieClip(mockTarget);
    assert.ok(mc);
    assert.strictEqual(typeof mc.corkScrew, 'function');
    const mcTl = mc.corkScrew('out');
    assert.ok(mcTl);
  });

  it('exports and initializes flipInX ActionScript with repeating spin cycle', async () => {
    const { flipInXActionScript, flipInX } = await import('../index');
    assert.strictEqual(typeof flipInXActionScript, 'function');
    assert.strictEqual(typeof flipInX, 'function');

    const mockTarget = { style: {}, nodeType: 1 } as unknown as HTMLElement;
    const tl = flipInX(mockTarget, { duration: 0.5, repeat: true, repeatDelay: 3 });
    assert.ok(tl);
    assert.strictEqual(typeof tl.to, 'function');
  });
});
