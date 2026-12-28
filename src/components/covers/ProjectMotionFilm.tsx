"use client";

export function ProjectMotionFilm({ slug }: { slug: string }) {
  switch (slug) {
    case "career-copilot":
      return (
        <div className="pmf pmf-copilot" aria-hidden="true">
          <div className="pmf-grid-bg" />
          <div className="pmf-copilot-top">
            <div className="pmf-ring-card">
              <svg className="pmf-ring-svg" viewBox="0 0 88 88">
                <circle className="pmf-ring-track" cx="44" cy="44" r="34" />
                <circle className="pmf-ring-arc" cx="44" cy="44" r="34" />
              </svg>
              <div className="pmf-ring-val">
                <strong>92%</strong>
                <span>ATS FIT</span>
              </div>
            </div>
            <div className="pmf-pillars">
              <div className="pmf-pillar" style={{ "--p": "0.94", "--d": "0ms" } as React.CSSProperties}>
                <div className="pmf-pillar-head">
                  <span>IMPACT</span>
                  <span>94%</span>
                </div>
                <div className="pmf-bar-track"><span className="pmf-bar-fill" /></div>
              </div>
              <div className="pmf-pillar" style={{ "--p": "0.91", "--d": "110ms" } as React.CSSProperties}>
                <div className="pmf-pillar-head">
                  <span>KEYWORDS</span>
                  <span>91%</span>
                </div>
                <div className="pmf-bar-track"><span className="pmf-bar-fill" /></div>
              </div>
              <div className="pmf-pillar" style={{ "--p": "0.88", "--d": "220ms" } as React.CSSProperties}>
                <div className="pmf-pillar-head">
                  <span>STRUCTURE</span>
                  <span>88%</span>
                </div>
                <div className="pmf-bar-track"><span className="pmf-bar-fill" /></div>
              </div>
            </div>
          </div>
          <div className="pmf-copilot-bot">
            <div className="pmf-evidence-chips">
              <span className="pmf-chip pmf-chip-mint">✓ FastAPI</span>
              <span className="pmf-chip pmf-chip-mint">✓ LangGraph</span>
              <span className="pmf-chip pmf-chip-ice">Gap: Kubernetes</span>
            </div>
            <div className="pmf-voice-wave" aria-hidden="true">
              <span className="pmf-wave-label">MOCK VOICE</span>
              <div className="pmf-wave-bars">
                <i /><i /><i /><i /><i />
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
            <span className="pmf-query-tag">YOLO11</span>
          </div>
          <div className="pmf-cctv-stage">
            <div className="pmf-scan-line" />
            <div className="pmf-bbox pmf-bbox-a">
              <span className="pmf-bbox-tag">ID #04 · 0.94</span>
            </div>
            <div className="pmf-bbox pmf-bbox-b">
              <span className="pmf-bbox-tag">BAY-02 · 0.89</span>
            </div>
            <svg className="pmf-track-svg" viewBox="0 0 320 110" fill="none">
              <path
                className="pmf-track-path"
                d="M 48 82 C 110 74, 155 46, 224 44"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
            </svg>
          </div>
          <div className="pmf-vision-foot">
            <span className="pmf-pill-verified">● 00:14:22 GROUNDED CLIP</span>
            <span className="pmf-pill-refused">✕ UNSUPPORTED CLAIM REFUSED</span>
          </div>
        </div>
      );

    case "aegisnode":
      return (
        <div className="pmf pmf-aegis" aria-hidden="true">
          <div className="pmf-term-head">
            <span className="pmf-term-dots"><i /><i /><i /></span>
            <span>aegisnode · pre-fetch guard</span>
          </div>
          <div className="pmf-term-cmd">
            <span className="pmf-prompt">$</span>
            <span className="pmf-cmd-text">npm install lodash-utils</span>
          </div>
          <div className="pmf-osv-scan">
            <div className="pmf-osv-beam" />
            <div className="pmf-osv-meta">
              <span>OSV ADVISORIES</span>
              <strong>219,412 CHECKED</strong>
            </div>
          </div>
          <div className="pmf-aegis-results">
            <div className="pmf-aegis-row pmf-aegis-block">
              <span className="pmf-aegis-badge">BLOCKED</span>
              <span className="pmf-aegis-pkg">lodash-utils</span>
              <span className="pmf-aegis-note">Typosquat · 0B written</span>
            </div>
            <div className="pmf-aegis-row pmf-aegis-allow">
              <span className="pmf-aegis-badge">SAFE</span>
              <span className="pmf-aegis-pkg">lodash@4.17.21</span>
              <span className="pmf-aegis-note">Verified signature</span>
            </div>
          </div>
        </div>
      );

    case "prompt-lab":
      return (
        <div className="pmf pmf-prompt" aria-hidden="true">
          <div className="pmf-prompt-before">
            <div className="pmf-prompt-label-row">
              <span className="pmf-tag-warn">VAGUE PROMPT</span>
              <span className="pmf-token-waste">~1,840 WASTED TOKENS</span>
            </div>
            <p className="pmf-prompt-raw">&ldquo;fix the auth bug&rdquo;</p>
          </div>
          <div className="pmf-ast-bridge">
            <span className="pmf-ast-node">src/lib/auth.ts</span>
            <span className="pmf-ast-pulse" />
            <span className="pmf-ast-node">verifySession()</span>
          </div>
          <div className="pmf-prompt-after">
            <div className="pmf-prompt-label-row">
              <span className="pmf-tag-ok">SYMBOL GROUNDED</span>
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
            <span className="pmf-stock-badge">● DETERMINISTIC</span>
          </div>
          <div className="pmf-chart-wrap">
            <svg className="pmf-chart-svg" viewBox="0 0 320 96" fill="none">
              {/* Monte Carlo fan paths */}
              <path className="pmf-mc-upper" d="M 190 46 Q 255 24, 308 14" />
              <path className="pmf-mc-mid" d="M 190 46 Q 255 40, 308 36" />
              <path className="pmf-mc-lower" d="M 190 46 Q 255 62, 308 76" />
              {/* Equity / price curve */}
              <path
                className="pmf-price-line"
                d="M 12 76 L 46 66 L 78 72 L 114 48 L 152 54 L 190 46"
              />
              {/* Candlesticks */}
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
