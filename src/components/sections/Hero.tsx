import "@/styles/motion-atmosphere.css";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { StaticBadge } from "@/components/badge/StaticBadge";
import { BadgeFlipHint } from "@/components/badge/BadgeFlipHint";
import { BadgeEnhancer } from "@/components/badge/BadgeEnhancer";
import { LanyardStage } from "@/components/badge/LanyardStage";
import { HeroAtmosphere } from "@/components/sections/HeroAtmosphere";
import { DocumentIcon } from "@/components/connect/glyphs";
import { Button } from "@/components/ui/Button";
import { Pill } from "@/components/ui/Pill";

export function Hero() {
  const featured = projects[0];
  return (
    <section id="hero" className="hero band" data-hero="">
      <HeroAtmosphere />
      <LanyardStage />
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <div className="hero-chip">
            <Pill tone="card" shadow className="hero-eyebrow-pill">
              <span className="hero-status-dot" aria-hidden="true" />
              <span className="hero-eyebrow-text">
                {profile.availability} <span aria-hidden="true">·</span> {profile.title}
              </span>
            </Pill>
          </div>
          <h1 className="hero-name" data-hero-name="">
            <span className="line-mask">
              <span className="hero-line hero-given">{profile.given}</span>
            </span>
            <span className="sr-only"> </span>
            <span className="line-mask">
              <span className="hero-line hero-family">{profile.family}</span>
            </span>
            <span className="sr-only">, {profile.title}</span>
          </h1>
          {profile.specialty ? <p className="hero-specialty">{profile.specialty}</p> : null}
          <div className="hero-actions">
            <div className="hero-btn">
              <Button href={`mailto:${profile.email}`} tone="cobalt">Email Priyansu</Button>
            </div>
            <div className="hero-btn hero-btn-2">
              <Button href={profile.github} external tone="card">GitHub</Button>
            </div>
            <div className="hero-btn hero-btn-3">
              <Button href="/Priyansu_Pattanaik_CV.pdf" external tone="card">
                <DocumentIcon />
                Resume
              </Button>
            </div>
          </div>
          {featured ? (
            <div className="hero-feature-row">
              <div className="hero-feature-meta">
                <span className="hero-feature-kicker">{featured.numeral} / Featured</span>
                <span className="hero-feature-sep" aria-hidden="true">·</span>
                <span className="hero-feature-title">{featured.name}</span>
              </div>
              <a className="hero-feature-cta" href="#work">
                View work <span aria-hidden="true">↗</span>
              </a>
            </div>
          ) : null}
        </div>
        <div className="hero-badge-col">
          <svg
            className="hero-cluster"
            viewBox="0 0 560 560"
            data-decor=""
            aria-hidden="true"
            focusable="false"
            style={{ pointerEvents: "none", zIndex: "var(--z-base)" }}
          >
            <defs>
              <radialGradient id="hero-reticle-glow" cx="54%" cy="50%" r="42%">
                <stop offset="0%" stopColor="var(--cobalt)" stopOpacity="0.14" />
                <stop offset="55%" stopColor="var(--ice)" stopOpacity="0.08" />
                <stop offset="100%" stopColor="var(--cobalt)" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="300" cy="280" r="220" fill="url(#hero-reticle-glow)" data-cluster-layer="1" />
            <g data-cluster-layer="2" fill="none" stroke="var(--ink)">
              <circle
                cx="300"
                cy="280"
                r="196"
                strokeWidth="1"
                strokeDasharray="3 8"
                opacity="0.18"
              />
              <path
                d="M 350 72 A 214 214 0 0 1 486 382"
                strokeWidth="1"
                opacity="0.16"
              />
            </g>
            <g data-cluster-layer="3" stroke="var(--ink)" strokeWidth="1" opacity="0.24">
              <path d="M 476 74 v 16 M 468 82 h 16" />
              <path d="M 476 470 v 16 M 468 478 h 16" />
              <path d="M 294 52 h 12 M 300 46 v 12" opacity="0.7" />
            </g>
            <text
              x="472"
              y="108"
              textAnchor="end"
              fill="var(--text-secondary)"
              opacity="0.72"
              fontFamily="var(--font-mono), monospace"
              fontSize="10"
              letterSpacing="0.12em"
              data-cluster-layer="1"
            >
              20.296° N · 85.825° E
            </text>
          </svg>
          <div className="badge-parallax" data-parallax="">
            <StaticBadge />
            <BadgeFlipHint />
            <BadgeEnhancer />
          </div>
        </div>
      </div>
    </section>
  );
}
