/**
 * Modern Flash Player Runtime Engine Entry Point.
 *
 * Distributable standalone player module exposing the <flash-player> Web Component
 * and the window.FlashPlayer runtime API.
 */

import { FlashPlayerElement } from './FlashPlayerElement';
import { FlashPlayerAPI, FlashRegistry } from './registry';

export * from './types';
export { FlashPlayerElement, FlashPlayerAPI, FlashRegistry };

// Ensure custom element is registered
if (typeof window !== 'undefined' && typeof customElements !== 'undefined' && !customElements.get('flash-player')) {
  customElements.define('flash-player', FlashPlayerElement);
}

export default FlashPlayerAPI;
