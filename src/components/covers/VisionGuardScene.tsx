"use client";

export function VisionGuardScene() {
  return (
    <div className="ws ws-vision" aria-hidden="true">
      <div className="ws-head">
        <span className="ws-query-pill">
          <span className="ws-dot-ice" />
          &ldquo;Person near north entrance?&rdquo;
        </span>
        <span className="ws-timecode">00:14:22</span>
      </div>

      <div className="ws-cctv-frame">
        {/* Architectural floorplan grid */}
        <svg className="ws-floor-svg" viewBox="0 0 360 150" fill="none">
          <rect x="16" y="14" width="328" height="122" rx="4" stroke="rgba(168,220,255,0.16)" strokeWidth="1" />
          <path d="M16 56 H112 M224 14 V92 M112 92 H344" stroke="rgba(168,220,255,0.14)" strokeWidth="1" />
          <text className="ws-floor-label" x="26" y="26" fill="rgba(168,220,255,0.45)" fontSize="8" fontFamily="var(--font-mono)">NORTH ENTRANCE · CAM-02</text>
          {/* BoT-SORT vector trajectory */}
          <path
            className="ws-botsort-path"
            d="M 54 106 C 110 100, 152 68, 224 58 C 266 52, 294 64, 306 86"
            stroke="#9ff0d2"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
        </svg>

        {/* YOLO11 corner-bracket bounding box */}
        <div className="ws-yolo-box">
          <span className="ws-yolo-tag">ID #04 · 0.96</span>
        </div>

        {/* Event Graph verification overlay */}
        <div className="ws-event-graph">
          <div className="ws-eg-chain">
            <span>ENTRY</span>
            <i>→</i>
            <span>TRACK #04</span>
            <i>→</i>
            <span>00:14:22</span>
          </div>
          <div className="ws-eg-badges">
            <span className="ws-eg-ok">✓ EVIDENCE GROUNDED</span>
            <span className="ws-eg-refused">✕ REFUSED · NO CLIP</span>
          </div>
        </div>
      </div>

      {/* Bottom timeline scrubber */}
      <div className="ws-timeline">
        <div className="ws-tl-track">
          <span className="ws-tl-marker" />
          <span className="ws-tl-playhead" />
        </div>
        <span className="ws-tl-label">YOLO11 + BoT-SORT</span>
      </div>
    </div>
  );
}
