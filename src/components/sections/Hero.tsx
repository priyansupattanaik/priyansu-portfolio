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
              <radialGradient id="hero-reticle-glow" cx="50%" cy="50%" r="44%">
                <stop offset="0%" stopColor="var(--cobalt)" stopOpacity="0.14" />
                <stop offset="55%" stopColor="var(--ice)" stopOpacity="0.08" />
                <stop offset="100%" stopColor="var(--cobalt)" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="280" cy="280" r="240" fill="url(#hero-reticle-glow)" data-cluster-layer="1" />
            <g className="hero-reticle-arcs" data-cluster-layer="2" fill="none" stroke="var(--ink)">
              <circle
                cx="280"
                cy="280"
                r="222"
                strokeWidth="1"
                strokeDasharray="3 8"
                opacity="0.2"
              />
              <path
                d="M 116 116 A 232 232 0 0 1 444 116"
                strokeWidth="1"
                opacity="0.16"
              />
              <path
                d="M 116 444 A 232 232 0 0 0 444 444"
                strokeWidth="1"
                opacity="0.16"
              />
            </g>
            <g className="hero-reticle-cross" data-cluster-layer="3" stroke="var(--ink)" strokeWidth="1" opacity="0.26">
              <path d="M 80 72 v 16 M 72 80 h 16" />
              <path d="M 480 72 v 16 M 472 80 h 16" />
              <path d="M 480 472 v 16 M 472 480 h 16" />
              <path d="M 274 36 h 12 M 280 30 v 12" opacity="0.7" />
              <path d="M 274 524 h 12 M 280 518 v 12" opacity="0.7" />
            </g>
            <text
              x="524"
              y="532"
              textAnchor="end"
              fill="var(--text-secondary)"
              opacity="0.78"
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
