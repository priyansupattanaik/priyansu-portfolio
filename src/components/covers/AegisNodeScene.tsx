"use client";

export function AegisNodeScene() {
  return (
    <div className="ws ws-aegis" aria-hidden="true">
      <div className="ws-head">
        <span className="ws-term-dots"><i /><i /><i /></span>
        <span className="ws-eyebrow">AEGISNODE CLI · WINDOWS</span>
        <span className="ws-mono-ice">OSV GUARD</span>
      </div>

      <div className="ws-term-box">
        <div className="ws-term-line">
          <span className="ws-term-prompt">$</span>
          <span>npm install lodash-ut<mark className="ws-typo-char">1</mark>ls</span>
        </div>
        <div className="ws-term-suggest">
          <span>→ Did you mean: <strong>lodash</strong>?</span>
          <span className="ws-verified-pill">✓ VERIFIED · 0 VULNS</span>
        </div>
      </div>

      {/* Pre-Fetch Intercept Shield */}
      <div className="ws-shield-stage">
        <div className="ws-shield-beam" />
        <div className="ws-shield-row">
          <div className="ws-shield-stat">
            <span>PRE-FETCH SHIELD</span>
            <strong>219,000 OSV SIGNATURES</strong>
          </div>
          <span className="ws-blocked-badge">BLOCKED PRE-FETCH</span>
        </div>
        <div className="ws-shield-foot">
          <span>TYPOSQUAT MATCH · 0 BYTES WRITTEN</span>
          <span className="ws-mono-mint">SAFE REGISTRY</span>
        </div>
      </div>
    </div>
  );
}
