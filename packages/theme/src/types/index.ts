import type { TextFieldProps } from '@mui/material';

export interface SiteMetadata {
  title: string;
  description: string;
  siteUrl: string;
  ogImage?: string;
  twitterImage?: string;
  twitterHandle?: string;
  themeColor?: string;
}

export interface BrandConfig {
  name: string;
  tagline?: string;
  logoType: "svg" | "text" | "custom" | "image";
  logoSrc?: string;
  customSvgLogo?: string;
  contextMenu: {
    enabled: boolean;
    copySvgLabel: string;
    guidelinesLabel: string;
    guidelinesUrl: string;
  };
}

export interface DropdownItem {
  title: string;
  description?: string;
  href: string;
  icon?: string;
  badge?: string;
  external?: boolean;
}

export interface DropdownGroup {
  heading?: string;
  items: DropdownItem[];
}

export interface NavItem {
  label: string;
  href?: string;
  badge?: string;
  external?: boolean;
  dropdown?: DropdownGroup[] | DropdownItem[];
}

export interface HeaderCTAConfig {
  label: string;
  route: string;
}

export interface NavigationConfig {
  remoteControlBadge?: {
    enabled: boolean;
    label: string;
    href: string;
    tooltip?: string;
  };
  headerCTA?: HeaderCTAConfig;
  search?: {
    enabled: boolean;
    placeholder?: string;
  };
  announcementBanner?: {
    enabled: boolean;
    text: string;
    href?: string;
  };
  links: NavItem[];
  primaryCta: {
    label: string;
    href: string;
    icon?: string;
  };
  secondaryCta?: {
    label: string;
    href: string;
    icon?: string;
  };
}

export interface ParticleConfig {
  enabled: boolean;
  count: number;
  interactive: boolean;
  colors: string[];
  maxSpeed?: number;
  connectionDistance?: number;
}

export interface HeroConfig {
  headline: string;
  subheadline?: string;
  gradientWords?: string[];
  primaryCta: {
    label: string;
    href: string;
    icon?: string;
  };
  secondaryCta: {
    label: string;
    href: string;
    icon?: string;
  };
  video: {
    enabled: boolean;
    badge?: string;
    title?: string;
    youtubeEmbedUrl?: string;
    thumbnailImage?: string;
    hoverText?: string;
  };
  particleField: ParticleConfig;
}

export interface FloatingIcon {
  name: string;
  symbol: string;
  label?: string;
  color?: string;
  x: number;
  y: number;
  size?: number;
  delay?: number;
}

export interface StatementConfig {
  badge?: string;
  headline: string;
  subtext?: string;
  floatingIcons: FloatingIcon[];
}

export interface CodeSnippet {
  language: string;
  filename?: string;
  code: string;
}

export interface TerminalCommand {
  cmd?: string;
  output?: string;
  isComment?: boolean;
}

export interface TerminalSnippet {
  prompt?: string;
  commands: TerminalCommand[];
}

export interface FeatureItem {
  id: string;
  tag: string;
  tabLabel?: string;
  title: string;
  description: string;
  badge?: string;
  cta?: {
    label: string;
    href: string;
  };
  previewType: "terminal" | "code" | "interactive-ui" | "graphic";
  codeSnippet?: CodeSnippet;
  terminalSnippet?: TerminalSnippet;
  uiMockup?: {
    type: "agent-manager" | "ide" | "cli" | "sdk" | "monorepo" | "cartridge";
    accentColor?: string;
  };
}

export interface FeaturesConfig {
  sectionTitle?: string;
  subtitle?: string;
  items: FeatureItem[];
}

export interface VideoItem {
  id: string;
  title: string;
  tagline: string;
  description: string;
  videoUrl: string;
  orientation: "landscape" | "portrait";
  duration: string;
  badge?: string;
  keyFeatures?: string[];
  cta?: {
    label: string;
    href: string;
  };
}

export interface VideosConfig {
  title: string;
  subtitle: string;
  items: VideoItem[];
}

export interface UseCaseItem {
  id: string;
  role: string;
  tagline: string;
  description: string;
  youtubeEmbedUrl?: string;
  videoUrl?: string;
  orientation?: "landscape" | "portrait";
  duration?: string;
  badge?: string;
  thumbnailGradient?: string;
  cta: {
    label: string;
    href: string;
  };
  keyFeatures?: string[];
}

export interface UseCasesConfig {
  title: string;
  subtitle: string;
  items: UseCaseItem[];
}

export interface SolutionCard {
  id: string;
  badge: string;
  tier: string;
  heading: string;
  description: string;
  features: string[];
  cta: {
    label: string;
    href: string;
    variant: "primary" | "secondary";
  };
  highlighted?: boolean;
}

export interface SolutionsConfig {
  title: string;
  subtitle: string;
  cards: SolutionCard[];
}

export interface BlogPost {
  id: string;
  title: string;
  date: string;
  category: "Product" | "Enterprise" | "Model" | "Engineering" | "Announcement" | "Architecture" | "Installation" | "Strategy";
  readTime?: string;
  href: string;
  summary?: string;
  gradient?: string;
}

export interface BlogsConfig {
  title: string;
  subtitle?: string;
  viewAllCta: {
    label: string;
    href: string;
  };
  posts: BlogPost[];
}

export interface AuthCtaConfig {
  badge: string;
  title: string;
  subtitle: string;
  primaryCta: {
    label: string;
    href: string;
  };
  secondaryCta: {
    label: string;
    href: string;
  };
  cliQuickInstall: {
    label: string;
    command: string;
  };
  trustBadge: string;
}

export interface FooterColumn {
  title: string;
  links: Array<{
    label: string;
    href: string;
    external?: boolean;
    badge?: string;
  }>;
}

export interface FooterConfig {
  tagline: string;
  brandName: string;
  address?: string;
  companyNumber?: string;
  columns: FooterColumn[];
  bottomLinks: Array<{
    label: string;
    href: string;
  }>;
  socialLinks?: Array<{
    platform: string;
    href: string;
  }>;
  contactLinks?: Array<{
    label: string;
    href: string;
    external?: boolean;
  }>;
  copyright: string;
}

export interface PwaIcon {
  src: string;
  sizes: string;
  type: string;
  purpose?: string;
}

export interface PwaConfig {
  enabled: boolean;
  name: string;
  shortName: string;
  description: string;
  startUrl: string;
  scope: string;
  display: "standalone" | "fullscreen" | "minimal-ui" | "browser";
  orientation: "any" | "natural" | "landscape" | "portrait";
  themeColor: string;
  backgroundColor: string;
  appleTouchIcon?: string;
  favicon?: string;
  icons: PwaIcon[];
}

export interface SiteConfig {
  metadata: SiteMetadata;
  brand: BrandConfig;
  pwa: PwaConfig;
  navigation: NavigationConfig;
  headerCTA?: HeaderCTAConfig;
  hero: HeroConfig;
  statement: StatementConfig;
  features: FeaturesConfig;
  videos: VideosConfig;
  useCases: UseCasesConfig;
  solutions: SolutionsConfig;
  blogs: BlogsConfig;
  authCta: AuthCtaConfig;
  footer: FooterConfig;
}

export interface MarkdownMeta {
  slug: string;
  cleanSlug: string;
  title: string;
  description: string;
  order: number;
  icon?: string;
  tags?: string[];
  smartImage?: string;
}

export interface MarkdownArticle extends MarkdownMeta {
  content: string;
  rawMarkdown: string;
}

export type GuideMeta = MarkdownMeta;
export type GuideArticle = MarkdownArticle;

// Design System Types
export type DesignSystemMode = 'light' | 'dark';

export interface DesignSystemThemeConfig {
  primary?: string;
  secondary?: string;
  background?: string;
  paper?: string;
  text?: string;
  textSecondary?: string;
}

export interface DesignSystemProviderProps {
  children: React.ReactNode;
  mode?: DesignSystemMode;
  themeConfig?: DesignSystemThemeConfig;
  waiting?: React.ReactNode | boolean;
}

export type ButtonSize = 'sm' | 'md' | 'lg';
export type ButtonTone = 'primary' | 'neutral' | 'danger';
export type ButtonVariant = 'solid' | 'outline' | 'ghost' | 'text';

export interface NxButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'color'> {
  variant?: ButtonVariant;
  tone?: ButtonTone;
  size?: ButtonSize;
  fullWidth?: boolean;
  href?: string;
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
  ariaLabel?: string;
  sx?: unknown;
}
export type ButtonProps = NxButtonProps;

export interface IconButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'color'> {
  icon?: React.ReactNode;
  variant?: ButtonVariant;
  tone?: ButtonTone;
  size?: ButtonSize;
  href?: string;
  ariaLabel?: string;
  color?: string;
  sx?: unknown;
}

export interface AlertProps {
  children?: React.ReactNode;
  title?: string;
  severity?: 'info' | 'success' | 'warning' | 'error';
  dismissible?: boolean;
}

export interface NxCardProps {
  children?: React.ReactNode;
  padding?: 'sm' | 'md' | 'lg';
  variant?: 'paper' | 'glass' | 'tile' | 'ink';
  hoverLift?: boolean;
  mode?: DesignSystemMode;
}
export type CardProps = NxCardProps;

export interface FieldProps extends Omit<TextFieldProps, 'label' | 'error' | 'helperText'> {
  label?: string;
  error?: string;
  helperText?: string;
  hint?: string;
}

export type HeadingTone = 'clay' | 'ink' | 'primary' | 'secondary';
export type HeadingVariant = 'label' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';

export interface HeadingProps extends React.HTMLAttributes<HTMLHeadingElement> {
  tone?: HeadingTone;
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'span';
  variant?: HeadingVariant;
  style?: React.CSSProperties;
  sx?: unknown;
}

export interface FeaturedImageData {
  src?: string;
  alt?: string;
  width?: number | string;
  height?: number | string;
  objectFit?: 'cover' | 'contain' | 'fill';
}

export interface OgImageVersion {
  path: string;
  dimensions?: {
    width: number;
    height: number;
  };
}

export interface OgImageItem {
  id?: string;
  category?: string;
  name?: string;
  versions?: {
    light?: OgImageVersion;
    dark?: OgImageVersion;
    [key: string]: OgImageVersion | undefined;
  };
}

export interface OgImagesManifest {
  items: OgImageItem[];
}

export interface FeaturedImageProps {
  image?: FeaturedImageData;
  slug?: string;
  alt?: string;
  width?: number | string;
  height?: number | string;
  objectFit?: 'cover' | 'contain' | 'fill';
  manifest?: OgImagesManifest;
  borderRadius?: string | number;
  flushTop?: boolean;
}

export interface AppShellProps {
  children: React.ReactNode;
  header?: React.ReactNode;
  footer?: React.ReactNode;
}

export interface SiteFooterLink {
  title: string;
  href: string;
}

export interface SiteFooterColumn {
  title: string;
  href: string;
  children?: SiteFooterLink[];
}

export interface SiteFooterProps {
  columns?: SiteFooterColumn[];
}

export interface SiteHeaderProps {
  title?: string;
  icon?: string;
  iconSize?: number;
  homeHref?: string;
  logoSrc?: string;
  logoAlt?: string;
  logo?: React.ReactNode;
  nav?: React.ReactNode;
  actions?: React.ReactNode;
  children?: React.ReactNode;
}

export interface SiteMainProps {
  children?: React.ReactNode;
  className?: string;
  featuredImage?: string;
}

export interface MenuDrawerProps {
  open: boolean;
  onClose: () => void;
  children?: React.ReactNode;
  navItems?: React.ReactNode;
  actions?: React.ReactNode;
  toggleAriaLabel?: string;
}

export interface PageSectionProps {
  children?: React.ReactNode;
  id?: string;
  className?: string;
  title?: string;
  subtitle?: string;
}

export interface SectionTitleProps {
  title: string;
  subtitle?: string;
  align?: 'left' | 'center' | 'right';
}

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface BreadcrumbProps {
  items: BreadcrumbItem[];
}

export type ShareSize = 'sm' | 'md' | 'lg' | 'small' | 'medium' | 'large';

export interface ShareProps {
  url?: string;
  title?: string;
  description?: string;
  size?: ShareSize;
}

export interface T_NavNode {
  slug?: string;
  path?: string;
  title?: string;
  label?: string;
  href?: string;
  children?: T_NavNode[];
  items?: T_NavNode[];
  [key: string]: unknown;
}

export interface SiteNavProps {
  nodes?: T_NavNode[];
  items?: T_NavNode[];
  navigateTo?: (path: string) => void;
}

export interface UseIsMobileOptions {
  breakpoint?: number;
  maxWidth?: number | string;
}

export interface VisibilityProps {
  children: React.ReactNode;
  isMobile?: boolean;
  maxWidth?: number | string;
  fallback?: React.ReactNode;
}

export interface SwatchProps {
  label: string;
  value: string;
}

export interface SwatchGroupProps {
  items: SwatchProps[];
}

export interface LogoProps {
  href?: string;
  name?: string;
  text?: string;
  subtitle?: string;
  src?: string;
  icon?: string;
  favicon?: boolean;
  faceColor?: string;
  smileColor?: string;
  iconSize?: number;
  children?: React.ReactNode;
}

