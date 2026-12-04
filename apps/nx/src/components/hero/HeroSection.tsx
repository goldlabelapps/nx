"use client";

import React from "react";
import { heroConfig, statementConfig } from "@/lib/nxConfig";
import { ParticleCanvas } from "./ParticleCanvas";
import { Button } from "@/components/ui/Button";
import { Rocket } from "lucide-react";

export function HeroSection() {
  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center pt-14 sm:pt-18 pb-8 overflow-hidden">
      {/* Background Particle Mesh & Ambient Glow */}
      <ParticleCanvas />
      
      {/* Radiant radial gradient background blooms */}
      <div className="pointer-events-none absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] sm:w-[900px] h-[400px] bg-gradient-to-tr from-[#0f172a]/15 via-slate-500/10 to-transparent rounded-full blur-3xl opacity-75" />

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Top Feature Pill Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#0f172a]/15 text-xs font-semibold text-[#0f172a] backdrop-blur-md mb-8 hover:bg-slate-50 transition-colors cursor-default shadow-sm dark:bg-[#f8fafc]/10 dark:border-[#f8fafc]/30 dark:text-[#f8fafc] dark:hover:bg-[#f8fafc]/15">
          <Rocket className="h-3.5 w-3.5 text-[#0f172a] dark:text-[#f8fafc]" />
          <span>{statementConfig.badge || "Modular Application Template"}</span>
        </div>

        {/* Hero Main Headline */}
        <h1 className="text-5xl sm:text-7xl lg:text-8xl font-medium tracking-tight text-slate-900 max-w-4xl mx-auto leading-[1.05]">
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0f172a] via-[#1e293b] to-[#0f172a] dark:from-[#f8fafc] dark:via-slate-200 dark:to-[#f8fafc]">
            {heroConfig.headline}
          </span>
        </h1>

        {/* Subheadline */}
        <p className="mt-6 text-base sm:text-lg lg:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed font-normal">
          {heroConfig.subheadline}
        </p>

        {/* Hero CTAs */}
        <div className="mt-8 sm:mt-10 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
          <Button
            href={heroConfig.primaryCta.href}
            variant="primary"
            size="lg"
            icon={heroConfig.primaryCta.icon}
            iconPosition="right"
            className="shadow-lg shadow-[#0f172a]/20 dark:shadow-[#f8fafc]/20 font-bold"
          >
            <span>{heroConfig.primaryCta.label}</span>
          </Button>

          <Button
            href={heroConfig.secondaryCta.href}
            variant="secondary"
            size="lg"
            icon={heroConfig.secondaryCta.icon}
            iconPosition="left"
            external={heroConfig.secondaryCta.href?.startsWith("http")}
            className="font-bold border-slate-300 hover:border-slate-400 text-slate-800 bg-slate-50 hover:bg-slate-100"
          >
            <span>{heroConfig.secondaryCta.label}</span>
          </Button>
        </div>
      </div>
    </section>
  );
}
