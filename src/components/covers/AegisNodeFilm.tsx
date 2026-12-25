"use client";

import { useEffect, useState } from "react";
import "../../styles/motion-aegis.css";

export function AegisNodeFilm({ active }: { active: boolean }) {
  const [tabVisible, setTabVisible] = useState(() =>
    typeof document === "undefined" ? true : !document.hidden,
  );
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window === "undefined"
      ? false
      : window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  useEffect(() => {
    const onVisibility = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMotionChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onMotionChange);

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      mq.removeEventListener("change", onMotionChange);
    };
  }, []);

  const playing = active && tabVisible && !reducedMotion;

  return (
    <div
      className="aegis-film"
      data-playing={playing ? "true" : "false"}
      role="img"
      aria-label="AegisNode pre-fetch security interceptor: catches npm install lodash-utlis, scans local OSV blocklist of ~219,000 packages, and blocks the typosquat with 0 bytes fetched."
    >
      <div className="aegis-stage">
        {/* Beat 1: Pre-Fetch Interception */}
        <div className="aegis-terminal">
          <div className="aegis-term-bar" aria-hidden="true">
            <div className="aegis-term-dots">
              <span className="aegis-term-dot" />
              <span className="aegis-term-dot" />
              <span className="aegis-term-dot" />
            </div>
            <span className="aegis-term-title">aegis-node · pre-fetch hook</span>
          </div>
          <div className="aegis-term-body">
            <div className="aegis-cmd-wrap">
              <span className="aegis-prompt" aria-hidden="true">
                $
              </span>
              <span className="aegis-cmd-text">npm install</span>
              <span className="aegis-pkg-target">
                <span className="aegis-bracket aegis-bracket--left" aria-hidden="true" />
                lodash-utlis
                <span className="aegis-bracket aegis-bracket--right" aria-hidden="true" />
              </span>
            </div>
            <span className="aegis-intercept-pill">Intercepted</span>
          </div>
        </div>

        {/* Beat 2: Local OSV Blocklist Scan */}
        <div className="aegis-scan-card">
          <div className="aegis-scan-head">
            <span className="aegis-scan-label">OSV Local DB · ~219,000 packages</span>
            <span className="aegis-scan-meta">0.4ms local</span>
          </div>
          <div className="aegis-scan-track" aria-hidden="true">
            <div className="aegis-scan-bar" />
          </div>
          <div className="aegis-pulse-row" aria-hidden="true">
            <span className="aegis-node-tag">CLI Hook</span>
            <svg className="aegis-pulse-svg" viewBox="0 0 200 14" preserveAspectRatio="none">
              <line className="aegis-pulse-track" x1="8" y1="7" x2="192" y2="7" />
              <line className="aegis-pulse-line" x1="8" y1="7" x2="192" y2="7" />
              <circle className="aegis-pulse-node" cx="8" cy="7" r="3" />
              <circle className="aegis-pulse-node" cx="100" cy="7" r="3" />
              <circle className="aegis-pulse-node" cx="192" cy="7" r="3" />
            </svg>
            <span className="aegis-node-tag">OSV Gate</span>
          </div>
        </div>

        {/* Beat 3: Verdict & Shield */}
        <div className="aegis-verdict">
          <div className="aegis-verdict-left">
            <div className="aegis-shield-wrap" aria-hidden="true">
              <svg className="aegis-shield-svg" viewBox="0 0 24 24">
                <path
                  className="aegis-shield-outline"
                  d="M12 2.5L4.5 5.8v5.4c0 5.1 3.2 9.4 7.5 10.8 4.3-1.4 7.5-5.7 7.5-10.8V5.8L12 2.5z"
                />
                <path className="aegis-shield-check" d="M8.8 12.2l2.2 2.2 4.4-4.6" />
              </svg>
            </div>
            <div className="aegis-verdict-copy">
              <p className="aegis-verdict-title">BLOCKED · Typosquat detected</p>
              <div className="aegis-verdict-diff">
                <span className="aegis-pkg-bad">lodash-utlis</span>
                <span className="aegis-pkg-arrow" aria-hidden="true">
                  →
                </span>
                <span className="aegis-pkg-good">lodash-utils</span>
              </div>
            </div>
          </div>
          <span className="aegis-bytes-chip">
            <span className="aegis-bytes-dot" aria-hidden="true" />0 bytes fetched
          </span>
        </div>
      </div>
    </div>
  );
}
