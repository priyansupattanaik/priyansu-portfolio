"use client";

import { usePortfolioMode } from "@/components/mode/PortfolioModeProvider";
import { StaticBadge } from "@/components/badge/StaticBadge";
import { DocumentIcon, GitHubMark } from "@/components/connect/glyphs";
import { profile } from "@/content/profile";
import { scrollPageTo } from "@/lib/scrollPage";

export function Hero() {
  const { mode } = usePortfolioMode();
  const isDesigner = mode === "designer";

  const handleExplore = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const targetId = isDesigner ? "designer-preview" : "work";
    const el = document.getElementById(targetId);
    if (!el) return;
    e.preventDefault();
    scrollPageTo(el, "nav");
  };

  return (
    <section id="hero" className="hero" data-hero="" data-mode={mode}>
      <div className="hero-ambient" aria-hidden="true" />
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <p className="hero-kicker">
            {isDesigner
              ? "VISUAL & PRODUCT DESIGNER · BHUBANESWAR, IN"
              : "AI ENGINEER & BUILDER · BHUBANESWAR, IN"}
          </p>
          <h1 className={`hero-name ${isDesigner ? "hero-name-serif" : ""}`}>
            {profile.name}
          </h1>
          <p className="hero-subtitle">
            {isDesigner
              ? "Designing high-contrast interfaces, tactile motion systems, and software that feels effortless."
              : "AI Engineer building language models, vision systems, and software that feels effortless."}
          </p>
          <div className="hero-actions">
            <a
              className="btn-primary-white"
              href={isDesigner ? "#designer-preview" : "#work"}
              onClick={handleExplore}
            >
              <span>{isDesigner ? "Explore Design" : "Explore Work"}</span>
              <span aria-hidden="true">→</span>
            </a>
            <a
              className="btn-dark-glass"
              href="/Priyansu_Pattanaik_CV.pdf"
              target="_blank"
              rel="noopener noreferrer"
            >
              <DocumentIcon />
              <span>Resume</span>
            </a>
            <a
              className="btn-dark-glass btn-github btn-icon-only"
              href={profile.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub profile"
            >
              <GitHubMark />
            </a>
          </div>
        </div>

        <div className="hero-badge-col">
          <StaticBadge />
        </div>
      </div>
    </section>
  );
}
