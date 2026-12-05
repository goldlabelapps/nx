import type { CSSProperties } from 'react';

export type GoldlabelMode = 'light' | 'dark';

export interface GoldlabelProps {
  /**
   * Stage presentation width (defaults to '100%').
   */
  width?: number | string;

  /**
   * Stage presentation height (defaults to '100%').
   */
  height?: number | string;

  /**
   * Color mode: 'dark' (black #000000 background) or 'light' (#FFFFFF background).
   * Automatically detected from host documentElement or custom events when omitted.
   */
  mode?: GoldlabelMode;

  /**
   * Alias for mode.
   */
  theme?: GoldlabelMode;

  /**
   * Whether movie automatically begins playback on mount (defaults to true).
   */
  autoPlay?: boolean;

  /**
   * Whether animation sequence loops continuously (defaults to true).
   */
  loop?: boolean;

  /**
   * Timeline playback speed multiplier (defaults to 1).
   */
  speed?: number;

  /**
   * Duration in seconds to hold the full logo on stage before animating out.
   * Defaults to 3.0 seconds as specified in instructions.
   */
  holdDuration?: number;

  /**
   * Callback fired whenever the sequence completes or repeats.
   */
  onComplete?: () => void;

  /**
   * Optional CSS class name attached to outer container.
   */
  className?: string;

  /**
   * Optional inline styles attached to outer container.
   */
  style?: CSSProperties;
}
