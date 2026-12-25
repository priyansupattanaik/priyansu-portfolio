"use client";

import { usePortfolioMode } from "@/components/mode/PortfolioModeProvider";

const DESIGN_PILLARS = [
  {
    index: "01",
    discipline: "Product UI",
    title: "Dark-Glass Systems & Spatial Clarity",
    description:
      "Designing high-contrast developer workspaces, AI copilots, and dense data interfaces where every border, hairline, and focus ring earns its pixels.",
    tags: ["Design Tokens", "Component Libraries", "AI Workspaces"],
  },
  {
    index: "02",
    discipline: "Motion & Kinetic",
    title: "Tactile Physics & Micro-Interactions",
    description:
      "Spring-driven transitions, pointer-reactive 3D passes, and GPU-composited reveals tuned to feel physical without ever blocking the user.",
    tags: ["Spring Physics", "View Transitions", "60fps Choreography"],
  },
  {
    index: "03",
    discipline: "Art Direction",
    title: "Editorial Typography & Atmospheric Light",
    description:
      "Pairing crisp grotesks and expressive serifs with calibrated volumetric lighting, restraint, and zero visual noise.",
    tags: ["Editorial Type", "Lighting & Depth", "Visual Identity"],
  },
] as const;

export function DesignerShell() {
  const { setMode } = usePortfolioMode();

  return (
    <section id="designer-preview" className="section designer-shell">
      <div className="wrap">
        <div className="designer-shell-head">
          <div>
            <p className="section-kicker">01 / VISUAL &amp; PRODUCT DESIGN</p>
            <h2 className="section-title designer-serif-title">Crafted for clarity, depth, and feel.</h2>
            <p className="designer-shell-sub">
              A focused look at the design language behind my AI systems—from dark-glass component
              architecture to tactile physics and editorial typography.
            </p>
          </div>
          <button
            type="button"
            className="btn-primary-white"
            onClick={() => setMode("engineer")}
          >
            ← Back to Engineer mode
          </button>
        </div>

        <div className="designer-grid">
          {DESIGN_PILLARS.map((pillar) => (
            <article key={pillar.index} className="glass-card designer-card">
              <div className="designer-card-top">
                <span className="mono-num">{pillar.index}</span>
                <span className="designer-discipline">{pillar.discipline}</span>
              </div>
              <h3 className="designer-card-title">{pillar.title}</h3>
              <p className="designer-card-desc">{pillar.description}</p>
              <div className="tag-row">
                {pillar.tags.map((tag) => (
                  <span key={tag} className="mono-tag">{tag}</span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
