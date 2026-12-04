import { forwardRef } from 'react';
import type { CSSProperties, HTMLAttributes } from 'react';

export interface IdentCharProps extends HTMLAttributes<HTMLSpanElement> {
  /** The character to display. */
  char: string;
  /** Index of the character within its word. */
  charIndex?: number;
  /** Index of the containing word. */
  wordIndex?: number;
  /** Global index of the character across the entire headline. */
  totalIndex?: number;
  /** Text color (default: #FFFFFF). */
  color?: string;
  /** Font family override for the pixel block aesthetic. */
  fontFamily?: string;
  /** Additional CSS class names. */
  className?: string;
  /** Custom inline style overrides. */
  style?: CSSProperties;
}

/**
 * Modern Flash IdentChar MovieClip.
 *
 * Dedicated character-level MovieClip representing an individual glyph rendered
 * in the iconic Flash pixel block typeface. Provides independent transform ownership
 * for GSAP animations and ActionScript targeting.
 */
export const IdentChar = forwardRef<HTMLSpanElement, IdentCharProps>(
  function IdentChar(
    {
      char,
      charIndex = 0,
      wordIndex = 0,
      totalIndex = 0,
      color = '#FFFFFF',
      fontFamily,
      className,
      style,
      ...rest
    },
    ref,
  ) {
    const isSpace = char === ' ' || char === '\u00A0';

    return (
      <span
        ref={ref}
        data-movieclip="ident-char"
        data-ident-char={charIndex}
        data-ident-word={wordIndex}
        data-char-index={totalIndex}
        data-char={char}
        className={`ident-char ${className ?? ''}`.trim()}
        style={{
          display: 'inline-block',
          position: 'relative',
          color,
          fontFamily:
            fontFamily ??
            "'Press Start 2P', 'Silkscreen', 'Pixelify Sans', 'Courier New', monospace",
          lineHeight: 1,
          willChange: 'transform, opacity',
          imageRendering: 'pixelated',
          WebkitFontSmoothing: 'none',
          MozOsxFontSmoothing: 'grayscale',
          userSelect: 'none',
          ...style,
        }}
        {...rest}
      >
        {isSpace ? '\u00A0' : char}
      </span>
    );
  },
);

IdentChar.displayName = 'IdentChar';

export default IdentChar;
