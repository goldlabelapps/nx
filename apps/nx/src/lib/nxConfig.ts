import nxConfigJson from "../../nx.config.json";

// Single source of truth for app identity, site configuration, and content metadata.
export const nxConfig: NxConfig = nxConfigJson as unknown as NxConfig;

export const metadataConfig: SiteMetadata = {
  title: nxConfig.metadata?.title || `${nxConfig.name}, ${nxConfig.tagline}`,
  tagline: nxConfig.metadata?.tagline || nxConfig.tagline,
  siteUrl: nxConfig.metadata?.siteUrl || nxConfig.url,
  twitterHandle: nxConfig.metadata?.twitterHandle || nxConfig.social.twitterHandle,
  twitterImage: nxConfig.metadata?.twitterImage || "/png/open-graph.png",
  ogImage: nxConfig.metadata?.ogImage || "/png/open-graph.png",
  themeColor: nxConfig.metadata?.themeColor || nxConfig.theme.light.primary,
};

export const brandConfig: BrandConfig = {
  name: nxConfig.brand?.name || nxConfig.name,
  tagline: nxConfig.brand?.tagline || nxConfig.tagline,
  logoType: (nxConfig.brand?.logoType as "svg" | "text" | "custom" | "image") || "svg",
  logoSrc: nxConfig.brand?.logoSrc || nxConfig.favicon,
  logoLight: nxConfig.brand?.logoLight || "/svg/headerlogo_light.svg",
  logoDark: nxConfig.brand?.logoDark || "/svg/headerlogo_dark.svg",
  contextMenu: nxConfig.brand?.contextMenu || {
    enabled: true,
    copySvgLabel: "Copy Template Logo as SVG",
    guidelinesLabel: "Template Guidelines",
    guidelinesUrl: "/",
  },
};

export const pwaConfig: PwaConfig = {
  enabled: nxConfig.pwa?.enabled ?? true,
  name: nxConfig.pwa?.name || nxConfig.name,
  shortName: nxConfig.pwa?.shortName || nxConfig.name,
  tagline: nxConfig.pwa?.tagline || nxConfig.tagline,
  startUrl: nxConfig.pwa?.startUrl || "/",
  scope: nxConfig.pwa?.scope || "/",
  display: (nxConfig.pwa?.display as "standalone" | "fullscreen" | "minimal-ui" | "browser") || "standalone",
  orientation: (nxConfig.pwa?.orientation as "any" | "natural" | "landscape" | "portrait") || "portrait",
  themeColor: nxConfig.pwa?.themeColor || nxConfig.theme.light.primary,
  backgroundColor: nxConfig.pwa?.backgroundColor || "#FFFFFF",
  appleTouchIcon: nxConfig.pwa?.appleTouchIcon || "/png/favicon.png",
  favicon: nxConfig.pwa?.favicon || nxConfig.favicon,
  icons: nxConfig.pwa?.icons || [],
};

export const navigationConfig: NavigationConfig = {
  remoteControlBadge: nxConfig.navigation?.remoteControlBadge || {
    enabled: true,
    label: "Docs",
    href: "/developer/developer-guide",
    tooltip: "Access documentation and guides",
  },
  links: (nxConfig.navigation?.links && nxConfig.navigation.links.length > 0)
    ? (nxConfig.navigation.links as NavItem[])
    : [
        {
          label: "Developer",
          href: "/developer",
          dropdown: [
            { title: "Installation", href: "/developer", description: "Installation and setup guide", icon: "Download" },
            { title: "Testing", href: "/developer/testing", description: "Running unit and integration test suites", icon: "ShieldCheck" },
            { title: "Agentic AI Workflows", href: "/developer/agentic-ai-workflows", description: "Building apps with AI agentic workflows", icon: "Sparkles" },
          ],
        },
        {
          label: "Packages",
          href: "/packages",
          dropdown: [
            { title: "Flash", href: "/packages/flash", description: "Flash animation engine & React cartridge library", icon: "Zap" },
            { title: "Uberedux", href: "/packages/uberedux", description: "State management and routing utilities", icon: "Layers" },
            { title: "CLI", href: "/packages/cli", description: "Command line interface tools", icon: "Terminal" },
          ],
        },
        {
          label: "Download",
          href: "https://github.com/goldlabelapps/nx",
          external: true,
          icon: "Github",
        },
      ],
  primaryCta: nxConfig.navigation?.primaryCta || {
    label: "GitHub",
    href: "https://github.com/goldlabelapps/nx",
    icon: "Github",
  },
  secondaryCta: nxConfig.navigation?.secondaryCta || {
    label: "Documentation",
    href: "/",
  },
};

export const heroConfig: HeroConfig = {
  headline: nxConfig.hero?.headline || nxConfig.tagline,
  subheadline: nxConfig.hero?.subheadline,
  gradientWords: nxConfig.hero?.gradientWords || nxConfig.tagline.split(" "),
  primaryCta: nxConfig.hero?.primaryCta || {
    label: "Get started",
    href: "/developer",
    icon: "ArrowRight",
  },
  secondaryCta: nxConfig.hero?.secondaryCta || {
    label: "Clone Repo",
    href: "https://github.com/goldlabelapps/nx",
    icon: "Github",
  },
  video: nxConfig.hero?.video || {
    enabled: false,
  },
  particleField: (nxConfig.hero?.particleField as ParticleConfig) || {
    enabled: true,
    count: 85,
    interactive: true,
    colors: [nxConfig.theme.light.primary, "#01358d", "#F97316", "#64748B", nxConfig.theme.dark.primary],
    maxSpeed: 0.45,
    connectionDistance: 140,
  },
};

export const statementConfig: StatementConfig = {
  badge: nxConfig.statement?.badge || "Architecture & Design",
  headline: nxConfig.statement?.headline || "Built with modern primitives, typed configurations, and responsive presentation.",
  subtext: nxConfig.statement?.subtext || "",
  floatingIcons: (nxConfig.statement?.floatingIcons as FloatingIcon[]) || [],
};

export const featuresConfig: FeaturesConfig = {
  sectionTitle: nxConfig.features?.sectionTitle || "Modular Features & Primitives",
  subtitle: nxConfig.features?.subtitle || "",
  items: (nxConfig.features?.items as FeatureItem[]) || [],
};

export const videosConfig: VideosConfig = {
  title: nxConfig.videos?.title || "Videos",
  subtitle: nxConfig.videos?.subtitle || "",
  items: (nxConfig.videos?.items as VideoItem[]) || [],
};

export const useCasesConfig: UseCasesConfig = {
  title: videosConfig.title,
  subtitle: videosConfig.subtitle,
  items: videosConfig.items.map((v) => ({
    id: v.id,
    role: v.title,
    tagline: v.tagline,
    description: v.description,
    videoUrl: v.videoUrl,
    orientation: v.orientation,
    duration: v.duration,
    badge: v.badge,
    keyFeatures: v.keyFeatures,
    cta: v.cta || { label: "Learn More", href: `/videos/${v.id}` },
  })),
};

export const solutionsConfig: SolutionsConfig = {
  title: nxConfig.solutions?.title || "Simple & Flexible Plans",
  subtitle: nxConfig.solutions?.subtitle || "",
  cards: (nxConfig.solutions?.cards as SolutionCard[]) || [],
};

export const authCtaConfig: AuthCtaConfig = {
  badge: nxConfig.authCta?.badge || "Open Source • Monorepo",
  title: nxConfig.authCta?.title || "Open Source on GitHub",
  subtitle:
    nxConfig.authCta?.subtitle ||
    "NX° is a powerful framework for rapidly bootstrapping modern apps.",
  primaryCta: nxConfig.authCta?.primaryCta || {
    label: "View on GitHub",
    href: "https://github.com/goldlabelapps/nx",
  },
  secondaryCta: nxConfig.authCta?.secondaryCta || {
    label: "Guide",
    href: "/developer/installation",
  },
  cliQuickInstall: nxConfig.authCta?.cliQuickInstall || {
    label: "Get Started",
    command: "git clone https://github.com/goldlabelapps/nx.git && cd nx && pnpm install",
  },
  trustBadge: nxConfig.authCta?.trustBadge || "NX°",
};

export const footerConfig: FooterConfig = {
  tagline: nxConfig.footer?.tagline || "Kind of a novel, kind of an app, kind of a joke, kind of art",
  address: nxConfig.footer?.address,
  companyNumber: nxConfig.footer?.companyNumber,
  bottomLinks: (nxConfig.footer?.bottomLinks && nxConfig.footer.bottomLinks.length > 0)
    ? nxConfig.footer.bottomLinks
    : [
        { label: "Privacy Policy", href: "/legal/privacy-policy" },
        { label: "Terms of Service", href: "/legal/terms-of-service" },
        { label: "Security & Guidelines", href: "/legal/security-and-guidelines" },
      ],
  copyright: nxConfig.footer?.copyright || "",
};

export const themeConfig: ThemeConfig = {
  defaultTheme: (nxConfig.theme?.defaultTheme as "light" | "dark") || "dark",
  featuredImageTheme: nxConfig.theme?.featuredImageTheme as "light" | "dark" | "auto" | undefined,
  light: nxConfig.theme?.light,
  dark: nxConfig.theme?.dark,
};

export const siteConfig: SiteConfig = {
  metadata: metadataConfig,
  brand: brandConfig,
  pwa: pwaConfig,
  navigation: navigationConfig,
  hero: heroConfig,
  statement: statementConfig,
  features: featuresConfig,
  videos: videosConfig,
  useCases: useCasesConfig,
  solutions: solutionsConfig,
  authCta: authCtaConfig,
  footer: footerConfig,
  theme: themeConfig,
};
