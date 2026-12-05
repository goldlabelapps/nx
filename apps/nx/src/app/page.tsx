import type { Metadata } from "next";
import { AppRouterLink as Link } from "@goldlabelapps/uberedux";
import { siteConfig } from "@/lib/nxConfig";
import { ParticleCanvas } from "@/components/hero/ParticleCanvas";
import {
  ArrowDown,
  ArrowRight,
  BookOpen,
  Code2,
  Terminal,
  Cpu,
  Sparkles,
  Key,
  ShieldCheck,
} from "lucide-react";

export async function generateMetadata(): Promise<Metadata> {
  const title = `${siteConfig.brand.name} — Modern App Framework`;
  const description = siteConfig.metadata.tagline;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      siteName: siteConfig.brand.name,
      url: siteConfig.metadata.siteUrl,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}


const docQuickLinks = [
  {
    title: "Developer Overview",
    href: "/developer",
    description: "Repository architecture, package layout, and monorepo structure.",
    icon: Code2,
  },
  {
    title: "Developer Guide",
    href: "/developer/developer-guide",
    description: "Engineering conventions, coding standards, and workflow practices.",
    icon: BookOpen,
  },
  {
    title: "Installation & Setup",
    href: "/developer/installation",
    description: "Step-by-step local setup, environment variables, and CLI tooling.",
    icon: Terminal,
  },
  {
    title: "Agentic AI Workflows",
    href: "/developer/agentic-ai-workflows",
    description: "Building Next.js apps with AI agentic workflows and Google Antigravity.",
    icon: Sparkles,
  },
  {
    title: "Environment Variables",
    href: "/developer/environment-variables",
    description: "Comprehensive reference of client-side and server-side environment variables.",
    icon: Key,
  },
  {
    title: "Testing & Verification",
    href: "/developer/testing",
    description: "Unit testing, integration suites, and quality assurance strategies.",
    icon: Cpu,
  },
];

const governmentStandardItems = [
  {
    title: "AGENTS.md",
    href: "https://github.com/goldlabelapps/government-standard/blob/main/AGENTS.md",
    description:
      "Operational directives, UK Government AI Standards (CDDO, GDS, NCSC), defensive security boundaries, and monorepo invariants.",
  },
  {
    title: ".agents/rules/government-standards.md",
    href: "https://github.com/goldlabelapps/government-standard/blob/main/.agents/rules/government-standards.md",
    description:
      "Normative control matrix (GS-AI-DATA-02, GS-AI-CODE-02, GS-AI-CODE-03, GS-AI-LOG-01, NCSC-AI-01, NCSC-SC-01, GDS-A11Y-01).",
  },
  {
    title: ".github/copilot-instructions.md",
    href: "https://github.com/goldlabelapps/government-standard/blob/main/.github/copilot-instructions.md",
    description: "Pair-programmer instructions for AI assistants.",
  },
  {
    title: ".github/workflows/security-gate.yml",
    href: "https://github.com/goldlabelapps/government-standard/blob/main/.github/workflows/security-gate.yml",
    description: "GitHub Actions workflow template for the hygiene gate (currently commented out).",
  },
  {
    title: "scripts/verify-hygiene.py",
    href: "https://github.com/goldlabelapps/government-standard/blob/main/scripts/verify-hygiene.py",
    description: "Python 3 runner that scans for hardcoded secrets and verifies internal Markdown links.",
  },
  {
    title: "scripts/setup-hooks.sh",
    href: "https://github.com/goldlabelapps/government-standard/blob/main/scripts/setup-hooks.sh",
    description: "Installs a local .git/hooks/pre-commit hook to run the hygiene check on staged files.",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#041209] text-slate-100 selection:bg-[#22C55E] selection:text-[#041209]">
      {/* HERO SECTION */}
      <section className="relative min-h-screen flex flex-col items-center justify-center pt-14 sm:pt-18 pb-10 overflow-hidden border-b border-[#14532D]/60">
        {/* Background Canvas & Ambient Glow */}
        <ParticleCanvas />
        <div className="pointer-events-none absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] sm:w-[1000px] h-[450px] bg-gradient-to-tr from-[#22C55E]/15 via-[#15803D]/15 to-[#4ADE80]/5 rounded-full blur-3xl opacity-80" />

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          {/* Top Version & Framework Badge */}
          <a
            href="https://github.com/goldlabelapps/nx"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0B2616]/90 border border-[#22C55E]/30 text-xs font-semibold text-[#4ADE80] backdrop-blur-md mb-8 hover:border-[#22C55E]/50 transition-all shadow-lg shadow-[#22C55E]/5"
          >
            <svg className="h-3.5 w-3.5 fill-current text-[#4ADE80]" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 1.5A10.5 10.5 0 0 0 8.68 22c.53.1.72-.23.72-.52v-1.8c-2.94.64-3.56-1.25-3.56-1.25-.48-1.2-1.17-1.52-1.17-1.52-.96-.65.07-.64.07-.64 1.06.08 1.62 1.08 1.62 1.08.94 1.6 2.47 1.14 3.07.87.1-.68.37-1.14.67-1.4-2.35-.27-4.82-1.17-4.82-5.22 0-1.15.42-2.08 1.08-2.82-.1-.27-.47-1.37.1-2.85 0 0 .9-.29 2.96 1.08a10.4 10.4 0 0 1 5.39 0c2.06-1.37 2.95-1.08 2.95-1.08.58 1.48.22 2.58.11 2.85.67.74 1.08 1.67 1.08 2.82 0 4.06-2.48 4.95-4.83 5.21.38.33.72.98.72 1.98v2.93c0 .29.19.63.73.52A10.5 10.5 0 0 0 12 1.5Z" />
            </svg>
            <span>Open Source</span>
          </a>

          {/* Hero Main Headline */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white max-w-5xl mx-auto leading-[1.1]">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#A7F3D0] via-[#4ADE80] to-[#22C55E]">
              NX°
            </span>
          </h1>

          {/* Primary Lead Paragraph */}
          <p className="mt-8 text-lg sm:text-xl text-slate-300 max-w-3xl mx-auto leading-relaxed font-normal">
            A powerful framework for rapidly bootstrapping modern apps. Built on modular JavaScript and NextJS, it streamlines fullstack development for both server-side Node and client-side React—so you can launch new web apps fast, without starting from scratch.
          </p>

          {/* CTA Buttons */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <a
              href="#explore"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white font-bold text-sm transition-all shadow-lg shadow-[#22C55E]/25 hover:shadow-[#4ADE80]/40 hover:-translate-y-0.5"
            >
              <span>More</span>
              <ArrowDown className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>

      {/* GOVERNMENT STANDARD SECTION */}
      <section id="government-standard" className="py-20 border-t border-[#14532D]/60 bg-[#041209]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <h2 className="text-xs font-mono font-extrabold uppercase tracking-widest text-[#4ADE80] mb-2">
                Government Standard
              </h2>
              <p className="text-2xl sm:text-3xl font-extrabold text-white">
                Foundational governance, security, and hygiene baseline.
              </p>
            </div>
            <a
              href="https://github.com/goldlabelapps/government-standard"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-bold text-[#4ADE80] hover:text-[#A7F3D0] transition-colors"
            >
              <span>Government Standards</span>
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {governmentStandardItems.map((item) => (
              <a
                key={item.title}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="p-6 rounded-2xl bg-[#0B2616]/50 border border-[#14532D]/60 hover:border-[#22C55E]/50 hover:bg-[#0B2616] transition-all group flex items-start gap-4"
              >
                <div className="p-3 rounded-xl bg-[#14532D]/60 text-[#4ADE80] group-hover:bg-[#15803D] group-hover:text-white transition-colors shrink-0">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-mono font-bold text-white group-hover:text-[#4ADE80] transition-colors break-all">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-400 mt-1.5">
                    {item.description}
                  </p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* DOCUMENTATION LAUNCHER GRID */}
      <section id="explore" className="py-20 border-t border-[#14532D]/60 bg-[#041209]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <h2 className="text-xs font-mono font-extrabold uppercase tracking-widest text-[#4ADE80] mb-2">
                Explore
              </h2>
              <p className="text-2xl sm:text-3xl font-extrabold text-white">
                Everything you need to build with NX°
              </p>
            </div>
            <Link
              href="/developer"
              className="inline-flex items-center gap-2 text-sm font-bold text-[#4ADE80] hover:text-[#A7F3D0] transition-colors"
            >
              <span>more</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {docQuickLinks.map((link, idx) => {
              const Icon = link.icon;
              return (
                <Link
                  key={idx}
                  href={link.href}
                  className="p-6 rounded-2xl bg-[#0B2616]/50 border border-[#14532D]/60 hover:border-[#22C55E]/50 hover:bg-[#0B2616] transition-all group flex items-start gap-4"
                >
                  <div className="p-3 rounded-xl bg-[#14532D]/60 text-[#4ADE80] group-hover:bg-[#15803D] group-hover:text-white transition-colors shrink-0">
                    <Icon className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white group-hover:text-[#4ADE80] transition-colors flex items-center gap-2">
                      <span>{link.title}</span>
                      <ArrowRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-400 mt-1">
                      {link.description}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}

