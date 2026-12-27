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
            <Pill tone="mint" shadow>
              <span className="ink-sq" aria-hidden="true" />
              {profile.availability}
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
          <div className="hero-pill">
            <Pill tone="cobalt" shadow className="title-pill">
              {profile.title}
            </Pill>
          </div>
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
                <span className="hero-feature-kicker">{featured.numeral} / Featured Work</span>
                <span className="hero-feature-title">{featured.name}</span>
                <span className="hero-feature-desc">{featured.caption}</span>
              </div>
              <a className="work-details-pill hero-feature-cta" href="#work">
                View work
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
              <pattern id="hero-dots" width="20" height="20" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1.5" fill="var(--ink)" opacity="0.16" />
              </pattern>
            </defs>
            <rect x="360" y="40" width="140" height="140" fill="url(#hero-dots)" data-cluster-layer="1" />
            <rect x="40" y="200" width="100" height="120" fill="url(#hero-dots)" data-cluster-layer="1" />
            <path d="M 40 40 A 140 140 0 0 1 180 180 L 40 180 Z" fill="var(--cobalt)" data-cluster-layer="2" />
            <circle cx="450" cy="110" r="55" fill="var(--ice)" data-cluster-layer="3" />
            <path d="M 430 310 A 80 80 0 0 1 430 470 Z" fill="var(--mint)" data-cluster-layer="3" />
            <rect x="50" y="350" width="100" height="100" rx="20" fill="var(--cobalt)" data-cluster-layer="2" />
            <g fill="var(--ink)" data-cluster-layer="1">
              <rect x="60" y="230" width="50" height="8" rx="4" />
              <rect x="60" y="250" width="38" height="8" rx="4" />
              <rect x="60" y="270" width="58" height="8" rx="4" />
            </g>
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
