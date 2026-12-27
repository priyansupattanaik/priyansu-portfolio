"use client";

import { useEffect, useState } from "react";

const SHAFT = "M 10 60 C 24 45 44 56 60 41 C 76 26 92 21 109 14";
const HEAD_TOP = "M 95 11 C 100 12 105 13 110 14";
const HEAD_BOTTOM = "M 109 15 C 108 20 104 25 100 29";

/** Hand-sketched graphite pencil annotation inviting the first badge flip. */
export function BadgeFlipHint() {
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const onFlip = () => setDismissed(true);
    window.addEventListener("carddesk:badge-flip", onFlip);
    return () => window.removeEventListener("carddesk:badge-flip", onFlip);
  }, []);

  return (
    <div
      className="badge-flip-hint"
      data-dismissed={dismissed ? "true" : "false"}
      aria-hidden="true"
    >
      <span className="badge-flip-hint-text">double-click to flip</span>
      <svg
        className="badge-flip-hint-arrow"
        viewBox="0 0 120 74"
        fill="none"
        focusable="false"
        aria-hidden="true"
      >
        {/* Paper-tooth graphite echo: fine broken lead grain offset by 0.6px */}
        <path
          className="hint-echo"
          d={SHAFT}
          transform="translate(0.6 0.6)"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeOpacity="0.34"
          strokeDasharray="11 2 4 1.5 18 2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Primary 2B graphite stroke */}
        <path
          className="hint-stroke"
          d={SHAFT}
          stroke="currentColor"
          strokeWidth="1.65"
          strokeOpacity="0.82"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          className="hint-head hint-head-a"
          d={HEAD_TOP}
          stroke="currentColor"
          strokeWidth="1.65"
          strokeOpacity="0.82"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          className="hint-head hint-head-b"
          d={HEAD_BOTTOM}
          stroke="currentColor"
          strokeWidth="1.65"
          strokeOpacity="0.82"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
