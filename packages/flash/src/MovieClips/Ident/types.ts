import type { CSSProperties, ReactNode } from 'react';

export interface IdentProps {
  /** Stage width constraint. Default: '100%'. */
  width?: string | number;
  /** Stage height constraint. Default: '100%'. */
  height?: string | number;
  /** Destination URL the CTA points to. Default: 'https://modern-flash.pro'. */
  href?: string;
  /** Link target when navigating via href. Default: '_blank'. */
  target?: '_blank' | '_self' | '_parent' | '_top';
  /** Primary brand headline. Default: 'Modern Flash'. */
  headline?: string;
  /** Short supporting tagline. Default: 'Vector motion for the modern web.'. */
  tagline?: string;
  /** Call-to-action button label. Default: 'Explore Modern Flash'. */
  ctaLabel?: string;
  /** Whether to show the modern-flash.pro destination pill. Default: true. */
  showDomainBadge?: boolean;
  /** Whether the entrance choreography starts automatically. Default: true. */
  autoPlay?: boolean;
  /** Whether subtle ambient bolt/ring motion loops after entrance. Default: true. */
  loop?: boolean;
  /** GSAP timeline playback speed multiplier. Default: 1. */
  speed?: number;
  /** Whether interactive CTA click audio is enabled. Default: true. */
  soundEnabled?: boolean;
  /** Background graphic layer ('sky' | 'none') or custom React node. Default: 'sky'. */
  background?: 'sky' | 'none' | ReactNode;
  /** Optional click handler overriding or augmenting default navigation. */
  onCtaClick?: () => void;
  /** Callback fired once the entrance ident sequence completes. */
  onComplete?: () => void;
  /** Additional CSS class names. */
  className?: string;
  /** Custom inline style overrides. */
  style?: CSSProperties;
}
