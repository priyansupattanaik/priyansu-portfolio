"use client";

import React from "react";
import dynamic from "next/dynamic";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TextReveal } from "@/components/motion/text-reveal";
import { Parallax } from "@/components/motion/parallax";
import { useLenisContext } from "@/components/layout/lenis-provider";
import { useLocalTime } from "@/hooks/use-local-time";
import { MANIFEST } from "@/data/content";
import { SITE } from "@/lib/site";
import { getToolIcon } from "@/components/icons";

// Lazy-load shader safely with ssr: false
const HeroShader = dynamic(() => import("./hero-shader"), {
  ssr: false,
  loading: () => (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 opacity-50"
      style={{
        background:
          "radial-gradient(60% 60% at 50% 30%, color-mix(in srgb, var(--accent) 22%, transparent), transparent)",
      }}
    />
  ),
});

export function Hero() {
  const { scrollTo } = useLenisContext();
  const localTime = useLocalTime(MANIFEST.profile.timezone);
  const currentExp = MANIFEST.experience[0];

  return (
    <section
      id="hero"
      className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden pt-28 pb-28 md:pb-32"
    >
      {/* L1: Hero Shader */}
      <HeroShader />

      {/* L3: Vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-b from-transparent via-transparent to-[var(--bg)]"
      />

      {/* Hero Content */}
      <div className="relative z-10 mx-auto w-full max-w-[72rem] px-5 md:px-8">
        <Parallax yFrom={0} yTo={-60}>
          <div className="max-w-3xl">
            {/* Availability Badge */}
            <div className="mb-6">
              <Badge status="Live">{MANIFEST.profile.availability}</Badge>
            </div>

            {/* Headline H1 with TextReveal */}
            <h1 className="sr-only">{MANIFEST.profile.name} — {MANIFEST.profile.role}</h1>
            <TextReveal
              text={MANIFEST.profile.name}
              as="h1"
              duration={0.9}
              staggerDelay={0.04}
              className="text-[clamp(3rem,7vw,5.5rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-[var(--text)]"
            />

            {/* Role line */}
            <p className="mt-6 text-[18px] leading-[1.7] text-[var(--text-muted)] max-w-2xl font-normal">
              {MANIFEST.profile.tagline}
            </p>

            {/* Currently One-Liner */}
            {currentExp && (
              <p className="mt-4 font-mono text-[13px] text-[var(--text-faint)]">
                Currently: <span className="text-[var(--text-muted)]">{currentExp.role} @ {currentExp.org}</span> — AI candidate evaluation & microservices.
              </p>
            )}

            {/* CTA Row */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Button
                variant="primary"
                onClick={() => scrollTo("#work", -80)}
                iconRight
              >
                {SITE.ui.viewWork}
              </Button>
              <Button
                variant="ghost"
                onClick={() => scrollTo("#contact", -80)}
              >
                {SITE.ui.getInTouch}
              </Button>
            </div>

            {/* Socials Row */}
            <div className="mt-8 flex items-center gap-2">
              {MANIFEST.socials.map((social) => (
                <a
                  key={social.label}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] border border-[var(--hairline)] text-[var(--text-muted)] transition-colors hover:border-[var(--hairline-strong)] hover:text-[var(--text)]"
                >
                  {getToolIcon(social.label.toLowerCase(), "h-4 w-4")}
                </a>
              ))}
            </div>
          </div>
        </Parallax>
      </div>

      {/* Bottom Meta Bar */}
      <div className="absolute bottom-0 left-0 right-0 z-10 border-t border-[var(--hairline)] bg-[var(--bg)]/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[72rem] items-center justify-between px-5 py-3 md:px-8 font-mono text-[12px] text-[var(--text-faint)]">
          <div className="flex items-center gap-2">
            <span>{MANIFEST.profile.location}</span>
            <span>·</span>
            <span>{localTime ? `${localTime} IST` : "Asia/Kolkata"}</span>
          </div>

          <button
            type="button"
            onClick={() => scrollTo("#work", -80)}
            className="flex items-center gap-2 transition-colors hover:text-[var(--text)] cursor-pointer"
          >
            <span>scroll ↓</span>
            <span className="relative inline-block h-5 w-[1px] bg-[var(--hairline-strong)] overflow-hidden">
              <span className="absolute top-0 left-0 h-full w-full bg-[var(--accent)] animate-[scrollBounce_1.6s_ease-in-out_infinite]" />
            </span>
          </button>
        </div>
      </div>

      <style jsx>{`
        @keyframes scrollBounce {
          0% {
            transform: translateY(-100%);
          }
          50% {
            transform: translateY(0%);
          }
          100% {
            transform: translateY(100%);
          }
        }
      `}</style>
    </section>
  );
}
