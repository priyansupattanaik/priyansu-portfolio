"use client";

export function ProjectMotionFilm({ slug }: { slug: string }) {
  switch (slug) {
    case "career-copilot":
      return (
        <div className="pmf pmf-copilot" aria-hidden="true">
          <div className="pmf-grid-bg" />
          <div className="pmf-copilot-top">
            <div className="pmf-ring-card">
              <svg className="pmf-ring-svg" viewBox="0 0 96 96">
                <circle className="pmf-ring-ticks" cx="48" cy="48" r="42" />
                <circle className="pmf-ring-track" cx="48" cy="48" r="34" />
                <circle className="pmf-ring-arc" cx="48" cy="48" r="34" />
              </svg>
              <div className="pmf-ring-val">
                <strong>92%</strong>
                <span>ATS MATCH</span>
              </div>
            </div>
            <div className="pmf-evidence-stream">
              <div className="pmf-stream-head">
                <span>JD EVIDENCE STREAM</span>
                <span className="pmf-live-tag">● VERIFIED</span>
              </div>
              <div className="pmf-stream-window">
                <div className="pmf-stream-track">
                  <div className="pmf-stream-row">
                    <span className="pmf-dot-mint" />
                    <span>FastAPI · Async Microservices</span>
                    <strong>94%</strong>
                  </div>
                  <div className="pmf-stream-row">
                    <span className="pmf-dot-mint" />
                    <span>LangGraph · Multi-Agent RAG</span>
                    <strong>91%</strong>
                  </div>
                  <div className="pmf-stream-row">
                    <span className="pmf-dot-ice" />
                    <span>Gap · Kubernetes Helm Charts</span>
                    <strong>PATH</strong>
                  </div>
                  <div className="pmf-stream-row">
                    <span className="pmf-dot-mint" />
                    <span>FastAPI · Async Microservices</span>
                    <strong>94%</strong>
                  </div>
                  <div className="pmf-stream-row">
                    <span className="pmf-dot-mint" />
                    <span>LangGraph · Multi-Agent RAG</span>
                    <strong>91%</strong>
                  </div>
                  <div className="pmf-stream-row">
                    <span className="pmf-dot-ice" />
                    <span>Gap · Kubernetes Helm Charts</span>
                    <strong>PATH</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="pmf-copilot-bot">
            <div className="pmf-evidence-chips">
              <span className="pmf-chip pmf-chip-mint">4-Pillar ATS</span>
              <span className="pmf-chip pmf-chip-ice">Skill-Gap Path</span>
            </div>
            <div className="pmf-voice-wave">
              <span className="pmf-wave-label">MOCK INTERVIEW</span>
              <div className="pmf-wave-bars">
                <i /><i /><i /><i /><i /><i />
              </div>
            </div>
          </div>
        </div>
      );

    case "vision-guard-ai":
      return (
        <div className="pmf pmf-vision" aria-hidden="true">
          <div className="pmf-query-bar">
            <span className="pmf-query-dot" />
            <span className="pmf-query-text">
              &ldquo;person entering bay 2 after 14:00&rdquo;
            </span>
            <span className="pmf-query-tag">REC · 24FPS</span>
          </div>
          <div className="pmf-cctv-stage">
            <div className="pmf-cctv-reticle" />
            <div className="pmf-scan-line" />
            <svg className="pmf-track-svg" viewBox="0 0 320 120" fill="none">
              <path
                className="pmf-track-path"
                d="M 42 78 C 96 28, 152 92, 212 42 C 252 16, 286 58, 268 86"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeDasharray="4 4"
              />
            </svg>
            <div className="pmf-bbox pmf-bbox-a">
              <span className="pmf-bbox-tag">ID #04 · 0.94</span>
            </div>
            <div className="pmf-bbox pmf-bbox-b">
              <span className="pmf-bbox-tag">BAY-02 · 0.89</span>
            </div>
          </div>
          <div className="pmf-vision-foot">
            <span className="pmf-pill-verified">● 00:14:22 GROUNDED CLIP</span>
            <span className="pmf-pill-refused">GUARD · NO HALLUCINATION</span>
          </div>
        </div>
      );

    case "aegisnode":
      return (
        <div className="pmf pmf-aegis" aria-hidden="true">
          <div className="pmf-term-head">
            <span className="pmf-term-dots"><i /><i /><i /></span>
            <span>AEGISNODE · OSV PRE-FETCH SHIELD</span>
            <span className="pmf-osv-count">219,412 DB</span>
          </div>
          <div className="pmf-pipe-stage">
            <div className="pmf-pipe-gate" />
            <div className="pmf-pipe-track">
              <div className="pmf-pipe-item pmf-pipe-safe">
                <span>SAFE</span>
                <strong>react@19.3.1</strong>
                <em>0 advisories</em>
              </div>
              <div className="pmf-pipe-item pmf-pipe-block">
                <span>BLOCKED</span>
                <strong>lodash-utils</strong>
                <em>Typosquat · 0B</em>
              </div>
              <div className="pmf-pipe-item pmf-pipe-safe">
                <span>SAFE</span>
                <strong>next@16.4.5</strong>
                <em>Verified</em>
              </div>
              <div className="pmf-pipe-item pmf-pipe-block">
                <span>BLOCKED</span>
                <strong>chalk-cli-x</strong>
                <em>OSV-2025-881</em>
              </div>
              <div className="pmf-pipe-item pmf-pipe-safe">
                <span>SAFE</span>
                <strong>react@19.3.1</strong>
                <em>0 advisories</em>
              </div>
              <div className="pmf-pipe-item pmf-pipe-block">
                <span>BLOCKED</span>
                <strong>lodash-utils</strong>
                <em>Typosquat · 0B</em>
              </div>
              <div className="pmf-pipe-item pmf-pipe-safe">
                <span>SAFE</span>
                <strong>next@16.4.5</strong>
                <em>Verified</em>
              </div>
              <div className="pmf-pipe-item pmf-pipe-block">
                <span>BLOCKED</span>
                <strong>chalk-cli-x</strong>
                <em>OSV-2025-881</em>
              </div>
            </div>
          </div>
          <div className="pmf-term-foot">
            <span>$ npm install</span>
            <span className="pmf-shield-status">● PRE-FETCH INTERCEPT ACTIVE</span>
          </div>
        </div>
      );

    case "prompt-lab":
      return (
        <div className="pmf pmf-prompt" aria-hidden="true">
          <div className="pmf-prompt-before">
            <div className="pmf-prompt-label-row">
              <span className="pmf-tag-warn">● VAGUE INPUT</span>
              <span className="pmf-token-waste">~1,840 WASTED TOKENS</span>
            </div>
            <p className="pmf-prompt-raw">&ldquo;fix the auth bug&rdquo;</p>
          </div>
          <div className="pmf-ast-conduit">
            <span className="pmf-ast-node">src/lib/auth.ts</span>
            <svg className="pmf-ast-flow-svg" viewBox="0 0 120 16" fill="none">
              <path className="pmf-ast-flow-line" d="M 0 8 H 120" />
            </svg>
            <span className="pmf-ast-node">verifySession()</span>
          </div>
          <div className="pmf-prompt-after">
            <div className="pmf-prompt-shimmer" />
            <div className="pmf-prompt-label-row">
              <span className="pmf-tag-ok">✓ SYMBOL GROUNDED</span>
              <span className="pmf-token-saved">-74% TOKENS</span>
            </div>
            <p className="pmf-prompt-rewritten">
              Update <code>verifySession()</code> in <code>auth.ts</code> to reject expired JWT claims.
            </p>
          </div>
        </div>
      );

    case "stockwise":
    default:
      return (
        <div className="pmf pmf-stockwise" aria-hidden="true">
          <div className="pmf-stock-head">
            <div className="pmf-stock-ticker">
              <strong>AAPL</strong>
              <span>QUANT RISK ENGINE · TS</span>
            </div>
            <span className="pmf-stock-badge">● MONTE CARLO LIVE</span>
          </div>
          <div className="pmf-chart-wrap">
            <svg className="pmf-chart-svg" viewBox="0 0 320 96" fill="none">
              <path className="pmf-mc-upper" d="M 190 46 Q 255 24, 308 14" />
              <path className="pmf-mc-mid" d="M 190 46 Q 255 40, 308 36" />
              <path className="pmf-mc-lower" d="M 190 46 Q 255 62, 308 76" />
              <path
                className="pmf-price-line"
                d="M 12 76 L 46 66 L 78 72 L 114 48 L 152 54 L 190 46"
              />
              <circle className="pmf-price-node" cx="190" cy="46" r="3.5" />
              <g className="pmf-candles">
                <rect x="42" y="58" width="8" height="16" rx="1.5" className="pmf-c-up" />
                <rect x="74" y="64" width="8" height="14" rx="1.5" className="pmf-c-dn" />
                <rect x="110" y="42" width="8" height="18" rx="1.5" className="pmf-c-up" />
                <rect x="148" y="48" width="8" height="14" rx="1.5" className="pmf-c-dn" />
                <rect x="186" y="36" width="8" height="20" rx="1.5" className="pmf-c-up" />
              </g>
            </svg>
          </div>
          <div className="pmf-quant-grid">
            <div className="pmf-quant-cell">
              <span>BETA</span>
              <strong>1.14</strong>
            </div>
            <div className="pmf-quant-cell">
              <span>SHARPE</span>
              <strong>1.86</strong>
            </div>
            <div className="pmf-quant-cell">
              <span>VaR 95%</span>
              <strong>-2.4%</strong>
            </div>
          </div>
        </div>
      );
  }
}
