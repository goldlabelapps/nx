import type { ReactNode } from 'react';

export const FLASH_KEYSTROKE_EVENT = 'flash:keystroke';
export const FLASH_TAP_EVENT = 'flash:tap';

/**
 * Detailed payload for a flash:keystroke event.
 */
export interface KeyStrokeEventDetail {
  /** The key value (e.g. 'Escape', 'Enter', 'a') */
  key: string;
  /** Physical key code (e.g. 'KeyA', 'Enter', 'Escape') */
  code: string;
  /** Alt / Option key modifier state */
  altKey: boolean;
  /** Control key modifier state */
  ctrlKey: boolean;
  /** Meta / Command / Windows key modifier state */
  metaKey: boolean;
  /** Shift key modifier state */
  shiftKey: boolean;
  /** Whether the key stroke is repeating */
  repeat: boolean;
  /** Keystroke event type */
  type: 'keydown' | 'keyup';
  /** True when keystroke originated within an interactive form input */
  isInput: boolean;
  /** Tag name of event target if available */
  targetTagName?: string;
  /** High-resolution timestamp when the event occurred */
  timestamp: number;
}

/**
 * Detailed payload for a flash:tap event (viewport tap or click).
 */
export interface TapEventDetail {
  /** Horizontal coordinate relative to viewport (alias for clientX) */
  x: number;
  /** Vertical coordinate relative to viewport (alias for clientY) */
  y: number;
  /** Viewport-relative horizontal coordinate */
  clientX: number;
  /** Viewport-relative vertical coordinate */
  clientY: number;
  /** Document-relative horizontal coordinate */
  pageX: number;
  /** Document-relative vertical coordinate */
  pageY: number;
  /** Physical screen horizontal coordinate */
  screenX: number;
  /** Physical screen vertical coordinate */
  screenY: number;
  /** Viewport width in CSS pixels */
  viewportWidth: number;
  /** Viewport height in CSS pixels */
  viewportHeight: number;
  /** Normalised horizontal position across viewport (0.0 to 1.0) */
  normalizedX: number;
  /** Normalised vertical position across viewport (0.0 to 1.0) */
  normalizedY: number;
  /** Input device pointer type ('mouse' | 'touch' | 'pen' | 'unknown') */
  pointerType: 'mouse' | 'touch' | 'pen' | 'unknown';
  /** True when tap originated within an interactive form input */
  isInput: boolean;
  /** Tag name of event target if available */
  targetTagName?: string;
  /** High-resolution timestamp when the event occurred */
  timestamp: number;
}

/**
 * Configuration options for keystroke listeners and hooks.
 */
export interface KeyStrokeListenerOptions {
  /** Optional filter for specific key values (case-insensitive) */
  keys?: string[];
  /** When true, ignore keystrokes triggered inside form inputs (default: true) */
  ignoreInputs?: boolean;
  /** Prevent native browser default behaviour */
  preventDefault?: boolean;
  /** Stop propagation of the native event */
  stopPropagation?: boolean;
  /** Listen for keydown, keyup, or both (default: 'keydown') */
  type?: 'keydown' | 'keyup' | 'both';
  /** Custom event target (defaults to window) */
  target?: EventTarget | null;
  /** Use event capturing */
  capture?: boolean;
}

/**
 * Configuration options for tap listeners and hooks.
 */
export interface TapListenerOptions {
  /** When true, ignore taps triggered inside form inputs (default: true) */
  ignoreInputs?: boolean;
  /** Custom event target (defaults to window) */
  target?: EventTarget | null;
  /** Use event capturing */
  capture?: boolean;
}

/**
 * Props for the declarative FlashInteraction provider component.
 */
export interface FlashInteractionProps {
  /** Enable global keystroke dispatching (default: true) */
  enableKeyStroke?: boolean;
  /** Enable global viewport tap dispatching (default: true) */
  enableTap?: boolean;
  /** Ignore events inside input fields by default (default: true) */
  ignoreInputs?: boolean;
  /** Callback triggered on every keystroke event */
  onKeyStroke?: (detail: KeyStrokeEventDetail, event: CustomEvent<KeyStrokeEventDetail>) => void;
  /** Callback triggered on every viewport tap event */
  onTap?: (detail: TapEventDetail, event: CustomEvent<TapEventDetail>) => void;
  /** Nested children */
  children?: ReactNode;
}
