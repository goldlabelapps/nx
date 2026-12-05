import { useId } from 'react';
import type { CSSProperties, SVGProps } from 'react';

export interface SkyProps extends SVGProps<SVGSVGElement> {
  className?: string;
  style?: CSSProperties;
}

/**
 * Modern Flash Sky MovieClip.
 *
 * Vector radial gradient sky background derived from assets/sky.svg.
 * Replaces hardcoded backgrounds with a smooth vector sky radial gradient.
 */
export function Sky({
  className,
  style,
  preserveAspectRatio = 'xMidYMid slice',
  ...props
}: SkyProps) {
  const gradientId = useId();

  return (
    <svg
      aria-hidden="true"
      data-movieclip="ident-sky"
      viewBox="0 0 1200 630"
      preserveAspectRatio={preserveAspectRatio}
      className={`ident-sky ${className ?? ''}`.trim()}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 0,
        ...style,
      }}
      {...props}
    >
      <title>sky</title>
      <defs>
        <radialGradient
          id={gradientId}
          cx="50%"
          cy="50%"
          fx="50%"
          fy="50%"
          r="109.24886%"
          gradientTransform="translate(0.5, 0.5), scale(0.525, 1), rotate(91.6928), translate(-0.5, -0.5)"
        >
          <stop stopColor="#DAEFF3" offset="0%" />
          <stop stopColor="#6EC1D4" offset="100%" />
        </radialGradient>
      </defs>
      <g id="Page-1" stroke="none" strokeWidth="1" fill="none" fillRule="evenodd">
        <rect id="sky" fill={`url(#${gradientId})`} x="0" y="0" width="1200" height="630" />
      </g>
    </svg>
  );
}

export default Sky;
