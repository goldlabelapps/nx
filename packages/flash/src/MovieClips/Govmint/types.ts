import type { CSSProperties } from 'react';

export interface GovmintProps {
  /** Container width constraint. Default: '100%'. */
  width?: string | number;
  /** Container height constraint. Default: '100%'. */
  height?: string | number;
  /** Primary portal headline. Default: 'Government Standard'. */
  headline?: string;
  /** Supporting portal tagline. Default: 'Architectural specification and open-source standards powering this site.'. */
  tagline?: string;
  /** Agent status text displayed above the headline. Default: 'Implementing government standards'. */
  agentMessage?: string;
  /** Backward-compatible alias for agentMessage. */
  agentText?: string;
  /** Security / classification badge text. Default: 'OPEN SPECIFICATION'. */
  badgeText?: string;
  /** Standard status label. Default: 'WCAG 2.2 AA Verified • Open Source'. */
  statusText?: string;
  /** Call-to-action button label. Default: 'Repository'. */
  ctaLabel?: string;
  /** Call-to-action destination URL. Default: 'https://github.com/goldlabelapps/government-standard'. */
  href?: string;
  /** Call-to-action link target attribute. Default: '_blank'. */
  target?: '_blank' | '_self' | '_parent' | '_top';
  /** Whether the entrance choreography plays automatically. Default: true. */
  autoPlay?: boolean;
  /** Whether ambient radar scanning loops after entrance. Default: true. */
  loop?: boolean;
  /** GSAP timeline playback speed multiplier. Default: 1. */
  speed?: number;
  /** Callback fired when the intro sequence completes. */
  onComplete?: () => void;
  /** Custom CSS classes. */
  className?: string;
  /** Custom inline style overrides. */
  style?: CSSProperties;
}
