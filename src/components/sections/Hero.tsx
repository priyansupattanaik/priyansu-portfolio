import { profile } from "@/content/profile";
import { IdBadge } from "@/components/badge/IdBadge";
import { Lanyard } from "@/components/badge/Lanyard";
import { Button } from "@/components/ui/Button";
import { Pill } from "@/components/ui/Pill";

export function Hero() {
  return (
    <section id="hero" className="hero band" data-hero="">
      <Lanyard />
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
              <span className="hero-line">{profile.given}</span>
            </span>
            <span className="line-mask">
              <span className="hero-line hero-line-2">{profile.family}</span>
            </span>
          </h1>
          <div className="hero-pill">
            <Pill tone="cobalt" shadow className="title-pill">
              {profile.title}
            </Pill>
          </div>
          <div className="hero-actions">
            <div className="hero-btn">
              <Button href={`mailto:${profile.email}`} tone="cobalt">Email me</Button>
            </div>
            <div className="hero-btn hero-btn-2">
              <Button href={profile.github} external tone="card">GitHub</Button>
            </div>
          </div>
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
                <circle cx="2" cy="2" r="1.5" fill="#0B0D12" opacity="0.16" />
              </pattern>
            </defs>
            <rect x="360" y="40" width="140" height="140" fill="url(#hero-dots)" />
            <rect x="40" y="200" width="100" height="120" fill="url(#hero-dots)" />
            <path d="M 40 40 A 140 140 0 0 1 180 180 L 40 180 Z" fill="#2F4BFF" />
            <circle cx="450" cy="110" r="55" fill="#A8DCFF" />
            <path d="M 430 310 A 80 80 0 0 1 430 470 Z" fill="#9FF0D2" />
            <rect x="50" y="350" width="100" height="100" rx="20" fill="#C9C4FF" />
            <g fill="#0B0D12">
              <rect x="60" y="230" width="50" height="8" rx="4" />
              <rect x="60" y="250" width="38" height="8" rx="4" />
              <rect x="60" y="270" width="58" height="8" rx="4" />
            </g>
          </svg>
          <div className="badge-parallax" data-parallax="">
            <IdBadge />
          </div>
        </div>
      </div>
    </section>
  );
}
