"use client";

import { useEffect, useState } from "react";
import "@/styles/motion-copilot.css";

const RESUME_SECTIONS = [
  { id: "summary", label: "Summary", kind: "lines-2" as const },
  { id: "experience", label: "Experience", kind: "lines-2" as const },
  { id: "projects", label: "Projects", kind: "lines-2" as const },
  { id: "skills", label: "Skills", kind: "pills" as const },
];

const KEYWORD_CHIPS = ["PyTorch", "FastAPI", "RAG"] as const;

const SCORE_STOPS = ["0%", "24%", "58%", "81%", "92%"] as const;

const EQ_BARS = [
  "cobalt",
  "mint",
  "cobalt",
  "mint",
  "cobalt",
  "mint",
  "cobalt",
  "mint",
  "cobalt",
] as const;

export function CopilotFilm({ active }: { active: boolean }) {
  const [tabHidden, setTabHidden] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const syncVisibility = () => setTabHidden(document.hidden);
    syncVisibility();
    document.addEventListener("visibilitychange", syncVisibility);

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setReducedMotion(mq.matches);
    syncMotion();
    mq.addEventListener("change", syncMotion);

    return () => {
      document.removeEventListener("visibilitychange", syncVisibility);
      mq.removeEventListener("change", syncMotion);
    };
  }, []);

  const playing = active && !tabHidden && !reducedMotion;

  return (
    <div
      className="copilot-film"
      data-playing={playing ? "true" : "false"}
      role="img"
      aria-label="Career Copilot 3-beat product workflow: resume extraction, 92% hybrid ATS scoring with PyTorch, FastAPI, and RAG evidence chips, and live AI mock interview."
    >
      {/* Top Studio Bar */}
      <div className="cf-topbar" aria-hidden="true">
        <div className="cf-brand">
          <span className="cf-brand-dot" />
          <span>01 / Career Copilot</span>
        </div>
        <div className="cf-phase-pills">
          <span className="cf-phase-pill cf-phase-pill--1">01 Extract</span>
          <span className="cf-phase-pill cf-phase-pill--2">02 ATS</span>
          <span className="cf-phase-pill cf-phase-pill--3">03 Interview</span>
        </div>
      </div>

      {/* Main 2-Column Studio Stage */}
      <div className="cf-stage" aria-hidden="true">
        {/* Beat 1 (0–2.5s): Resume Extraction */}
        <section className="cf-card">
          <header className="cf-card-head">
            <span className="cf-card-label">Resume_Parse.pdf</span>
            <span className="cf-status-tag">4 Sections</span>
          </header>

          <div className="cf-resume-body">
            <div className="cf-scanline" />
            {RESUME_SECTIONS.map((sec, idx) => (
              <div key={sec.id} className={`cf-resume-sec cf-resume-sec--${idx + 1}`}>
                <div className="cf-sec-top">
                  <span className="cf-sec-title">{sec.label}</span>
                  <span className="cf-sec-check" />
                </div>
                {sec.kind === "pills" ? (
                  <div className="cf-skel-pills">
                    <span className="cf-skel-pill" />
                    <span className="cf-skel-pill" />
                    <span className="cf-skel-pill" />
                  </div>
                ) : (
                  <div className="cf-skel-lines">
                    <span className="cf-skel-line cf-skel-line--full" />
                    <span
                      className={`cf-skel-line ${
                        idx === 0 ? "cf-skel-line--mid" : "cf-skel-line--short"
                      }`}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Right Column Stack: Beat 2 + Beat 3 */}
        <div className="cf-right-col">
          {/* Beat 2 (2.5–5.0s): Hybrid ATS Scoring */}
          <section className="cf-card">
            <header className="cf-card-head">
              <span className="cf-card-label">Hybrid ATS Score</span>
              <span className="cf-status-tag">Strong Fit</span>
            </header>

            <div className="cf-ats-body">
              <div className="cf-ring-wrap">
                <svg className="cf-ring-svg" viewBox="0 0 88 88" focusable="false">
                  <circle className="cf-ring-track" cx="44" cy="44" r="34" />
                  <circle className="cf-ring-progress" cx="44" cy="44" r="34" />
                </svg>
                <div className="cf-ring-readout">
                  <div className="cf-score-window">
                    <div className="cf-score-reel">
                      {SCORE_STOPS.map((val) => (
                        <span key={val}>{val}</span>
                      ))}
                    </div>
                  </div>
                  <span className="cf-score-sub">Match</span>
                </div>
              </div>

              <div className="cf-chips-col">
                <span className="cf-chips-label">Matched Evidence</span>
                <div className="cf-chips-row">
                  {KEYWORD_CHIPS.map((chip, idx) => (
                    <span key={chip} className={`cf-chip cf-chip--${idx + 1}`}>
                      <span className="cf-chip-dot" />
                      <span>{chip}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Beat 3 (5.0–7.5s): Live AI Mock Interview */}
          <section className="cf-card">
            <header className="cf-card-head">
              <span className="cf-card-label">Live AI Mock</span>
              <span className="cf-status-tag">Voice Active</span>
            </header>

            <div className="cf-interview-body">
              <div className="cf-prompt-bar">
                <span className="cf-brand-dot" />
                <span className="cf-prompt-text">
                  &ldquo;Walk through your hybrid retrieval pipeline...&rdquo;
                </span>
              </div>

              <div className="cf-eq-wrap">
                <span className="cf-eq-label">Audio Stream</span>
                <div className="cf-eq-bars">
                  {EQ_BARS.map((tone, idx) => (
                    <span
                      key={idx}
                      className={`cf-eq-bar cf-eq-bar--${tone} cf-eq-bar--${idx + 1}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
