"use client";

export function CareerCopilotScene() {
  return (
    <div className="ws ws-copilot" aria-hidden="true">
      <div className="ws-grid" />
      <div className="ws-head">
        <span className="ws-eyebrow">CAREER WORKSPACE · PRIVATE</span>
        <span className="ws-status-mint">● HYBRID ATS</span>
      </div>

      <div className="ws-copilot-body">
        {/* Left: Resume PDF Scanner Card */}
        <div className="ws-resume-card">
          <div className="ws-resume-head">
            <span>RESUME.PDF</span>
            <span className="ws-mono-dim">PARSED</span>
          </div>
          <div className="ws-resume-lines">
            <span className="ws-line ws-line-lg" />
            <span className="ws-line ws-line-md" />
            <div className="ws-ev-chips">
              <span className="ws-chip ws-chip-mint">FastAPI</span>
              <span className="ws-chip ws-chip-ice">LangGraph</span>
              <span className="ws-chip ws-chip-mint">PyTorch</span>
            </div>
            <span className="ws-line ws-line-sm" />
          </div>
          <div className="ws-scan-bar" />
        </div>

        {/* Right: 4-Pillar ATS & Voice Interview Morph */}
        <div className="ws-copilot-right">
          <div className="ws-ats-panel">
            <div className="ws-ats-top">
              <svg className="ws-ats-ring" viewBox="0 0 64 64">
                <circle className="ws-ring-bg" cx="32" cy="32" r="25" />
                <circle className="ws-ring-fg" cx="32" cy="32" r="25" />
              </svg>
              <div className="ws-ats-score">
                <strong>92%</strong>
                <span>STRONG FIT</span>
              </div>
            </div>
            <div className="ws-pillars">
              <div className="ws-pillar">
                <div className="ws-pillar-meta"><span>Role Fit</span><span>94%</span></div>
                <div className="ws-bar"><i style={{ "--w": "0.94" } as React.CSSProperties} /></div>
              </div>
              <div className="ws-pillar">
                <div className="ws-pillar-meta"><span>Keywords</span><span>91%</span></div>
                <div className="ws-bar"><i style={{ "--w": "0.91" } as React.CSSProperties} /></div>
              </div>
              <div className="ws-pillar">
                <div className="ws-pillar-meta"><span>Impact</span><span>89%</span></div>
                <div className="ws-bar"><i style={{ "--w": "0.89" } as React.CSSProperties} /></div>
              </div>
              <div className="ws-pillar">
                <div className="ws-pillar-meta"><span>Clarity</span><span>93%</span></div>
                <div className="ws-bar"><i style={{ "--w": "0.93" } as React.CSSProperties} /></div>
              </div>
            </div>
          </div>

          <div className="ws-voice-overlay">
            <div className="ws-voice-head">
              <span className="ws-voice-dot" />
              <span>LIVE VOICE MOCK</span>
            </div>
            <div className="ws-voice-bars">
              <i /><i /><i /><i /><i /><i /><i /><i />
            </div>
            <p className="ws-voice-caption">&ldquo;Walk through your FastAPI RAG pipeline.&rdquo;</p>
            <div className="ws-gap-pill">SKILL GAP → K8S PATH</div>
          </div>
        </div>
      </div>
    </div>
  );
}
