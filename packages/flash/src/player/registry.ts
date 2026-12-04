/**
 * Modern Flash Player Movie Registry.
 *
 * Maintains registered movie modules and coordinates dynamic asset resolution.
 */

import type { FlashMovieDefinition } from './types';

const registry = new Map<string, FlashMovieDefinition>();

export const FlashRegistry = {
  /**
   * Register a compiled movie definition into the global runtime.
   */
  register(definition: FlashMovieDefinition): void {
    if (!definition || !definition.manifest || !definition.manifest.id) {
      console.warn('[FlashPlayer] Attempted to register invalid movie definition:', definition);
      return;
    }
    registry.set(definition.manifest.id, definition);
  },

  /**
   * Retrieve a movie definition by identifier.
   */
  get(id: string): FlashMovieDefinition | undefined {
    return registry.get(id);
  },

  /**
   * Check whether a movie identifier is registered.
   */
  has(id: string): boolean {
    return registry.has(id);
  },

  /**
   * List all registered movie identifiers.
   */
  list(): string[] {
    return Array.from(registry.keys());
  },

  /**
   * Clear all registered movies (used in test harnesses).
   */
  clear(): void {
    registry.clear();
  },
};

/**
 * Global FlashPlayer runtime API exposed on window.FlashPlayer.
 */
export const FlashPlayerAPI = {
  version: '0.7.0',
  registry: FlashRegistry,
  registerMovie(definition: FlashMovieDefinition): void {
    FlashRegistry.register(definition);
  },
  getMovie(id: string): FlashMovieDefinition | undefined {
    return FlashRegistry.get(id);
  },
};

// Bind to window.FlashPlayer if running in browser context
if (typeof window !== 'undefined') {
  const win = window as unknown as { FlashPlayer?: typeof FlashPlayerAPI };
  win.FlashPlayer = FlashPlayerAPI;
}
