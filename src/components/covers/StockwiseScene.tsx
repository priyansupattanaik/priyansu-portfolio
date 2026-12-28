"use client";

export function StockwiseScene() {
  return (
    <div className="ws ws-stockwise" aria-hidden="true">
      <div className="ws-head">
        <span className="ws-eyebrow">STOCKWISE · AAPL</span>
        <span className="ws-status-mint">
          TS RISK ENGINE<span className="ws-hide-sm"> · 100% DETERMINISTIC</span>
        </span>
      </div>

      <div className="ws-chart-stage">
        <svg className="ws-stock-svg" viewBox="0 0 360 118" fill="none">
          {/* Subtle grid hairlines */}
          <path d="M 16 28 H 344 M 16 58 H 344 M 16 88 H 344" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
          {/* Monte Carlo probability cones */}
          <path
            className="ws-mc-cone"
            d="M 218 52 Q 278 24, 340 16 L 340 92 Q 278 78, 218 52 Z"
            fill="rgba(47, 75, 255, 0.22)"
          />
          <path className="ws-mc-edge" d="M 218 52 Q 278 24, 340 16" stroke="#a8dcff" strokeWidth="1.2" strokeDasharray="3 3" />
          <path className="ws-mc-edge" d="M 218 52 Q 278 52, 340 48" stroke="#9ff0d2" strokeWidth="1.4" strokeDasharray="3 3" />
          <path className="ws-mc-edge" d="M 218 52 Q 278 78, 340 92" stroke="#a8dcff" strokeWidth="1.2" strokeDasharray="3 3" />

          {/* Candlesticks */}
          <g className="ws-candles">
            <rect x="36" y="72" width="10" height="20" rx="1.5" fill="#9ff0d2" />
            <rect x="70" y="78" width="10" height="16" rx="1.5" fill="#f6b3a8" />
            <rect x="104" y="56" width="10" height="24" rx="1.5" fill="#9ff0d2" />
            <rect x="138" y="62" width="10" height="18" rx="1.5" fill="#f6b3a8" />
            <rect x="172" y="46" width="10" height="24" rx="1.5" fill="#9ff0d2" />
            <rect x="208" y="40" width="10" height="22" rx="1.5" fill="#9ff0d2" />
          </g>

          {/* Price curve */}
          <path
            className="ws-equity-line"
            d="M 24 88 L 41 78 L 75 84 L 109 60 L 143 66 L 177 50 L 218 52"
            stroke="#a8dcff"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        {/* Gliding crosshair reticle */}
        <div className="ws-crosshair" />

        {/* Grounded AI citation callout */}
        <div className="ws-ai-callout">
          <span className="ws-sec-tag">SEC 10-K</span>
          <span>AI GROUNDED</span>
        </div>
      </div>

      {/* Deterministic Quant Metrics Bar */}
      <div className="ws-quant-bar">
        <div className="ws-q-item">
          <span>SHARPE</span>
          <strong>1.84</strong>
        </div>
        <div className="ws-q-item">
          <span>BETA</span>
          <strong>1.12</strong>
        </div>
        <div className="ws-q-item">
          <span>VaR 95%</span>
          <strong>-2.4%</strong>
        </div>
      </div>
    </div>
  );
}
