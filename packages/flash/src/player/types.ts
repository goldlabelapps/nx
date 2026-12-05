/**
 * Modern Flash Player & SWF Contract Interfaces.
 *
 * Provides the formal protocol between compiled Flash movie assets (.swf.js)
 * and the host runtime player (<flash-player>).
 */

export type StageScaleMode = 'showAll' | 'exactFit' | 'noScale' | 'cover';

export interface FlashStageDimensions {
  width: number | string;
  height: number | string;
  aspectRatio?: string;
  backgroundColor?: string;
  fps?: number;
}

export interface FlashMovieManifest {
  /** Unique movie identifier (e.g. 'ident', 'poker-dice'). */
  id: string;
  /** Human-readable movie title. */
  name: string;
  /** Semantic version string. */
  version: string;
  /** Optional movie description. */
  description?: string;
  /** Author or studio attribution. */
  author?: string;
  /** Stage configuration requirements. */
  stage: FlashStageDimensions;
  /** Default runtime properties. */
  defaultProps?: Record<string, unknown>;
}

export interface FlashMovieInstance {
  /** Trigger or resume movie playback. */
  play(): void;
  /** Pause timeline and physics. */
  pause(): void;
  /** Stop and reset movie to initial frame. */
  stop(): void;
  /** Clean up DOM nodes, listeners, and audio stems. */
  destroy(): void;
  /** Dynamically update movie properties without full remount. */
  setProps(props: Record<string, unknown>): void;
}

export interface FlashStageContext {
  /** The host DOM element representing the movie stage. */
  container: HTMLElement;
  /** Shadow root reference when shadow DOM isolation is active. */
  shadowRoot?: ShadowRoot | null;
  /** The movie manifest supplied by the movie module. */
  manifest: FlashMovieManifest;
  /** Consolidated runtime properties merged from attributes and defaults. */
  props: Record<string, unknown>;
  /** Web Audio API context provided by the player host. */
  audioContext?: AudioContext | null;
  /** Stage scale mode applied by the player host. */
  scaleMode: StageScaleMode;
  /** Lifecycle hook invoked when the movie completes its sequence. */
  onComplete?: () => void;
  /** Event dispatcher to notify the host player. */
  dispatchEvent: (eventName: string, detail?: unknown) => void;
}

export interface FlashMovieDefinition {
  /** Metadata and default requirements. */
  manifest: FlashMovieManifest;
  /** Mount factory instantiating the movie inside the stage context. */
  mount: (context: FlashStageContext) => FlashMovieInstance;
}

export interface FlashPlayerOptions {
  src?: string;
  movie?: string;
  width?: string | number;
  height?: string | number;
  scaleMode?: StageScaleMode;
  backgroundColor?: string;
  autoPlay?: boolean;
  loop?: boolean;
  speed?: number;
  props?: Record<string, unknown>;
}
