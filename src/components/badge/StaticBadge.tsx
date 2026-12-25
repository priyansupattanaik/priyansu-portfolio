"use client";

import { useRef, useState, type PointerEvent } from "react";
import { usePortfolioMode } from "@/components/mode/PortfolioModeProvider";
import { profile } from "@/content/profile";
import { triggerHaptic } from "@/lib/haptics";
import { Barcode } from "./Barcode";

export function StaticBadge() {
  const { mode } = usePortfolioMode();
  const cardRef = useRef<HTMLDivElement>(null);
  const [swingKey, setSwingKey] = useState(0);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, sx: 50, sy: 30, hovering: false });

  const roleLabel = mode === "designer" ? "VISUAL & PRODUCT DESIGNER" : "AI ENGINEER";

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const ry = (px - 0.5) * 16;
    const rx = (0.5 - py) * 14;
    setTilt({
      rx,
      ry,
      sx: Math.round(px * 100),
      sy: Math.round(py * 100),
      hovering: true,
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0, sx: 50, sy: 30, hovering: false });
  };

  const handleClick = () => {
    triggerHaptic(10);
    setSwingKey((k) => k + 1);
  };

  return (
    <div className="lanyard-pass-wrap">
      {/* Woven charcoal strap + dark anodized metal clasp */}
      <div className="lanyard-strap-assembly" aria-hidden="true">
        <div className="lanyard-woven-strap" />
        <div className="lanyard-clasp">
          <span className="lanyard-clasp-ring" />
          <span className="lanyard-clasp-body" />
          <span className="lanyard-clasp-pin" />
        </div>
      </div>

      {/* Physical Matte-Black ID Pass */}
      <div
        key={swingKey}
        className={`lanyard-pendulum ${swingKey > 0 ? "is-swinging" : ""}`}
      >
        <div
          ref={cardRef}
          className="lanyard-card"
          role="button"
          tabIndex={0}
          aria-label={`ID pass for ${profile.name}, ${roleLabel}. Click for pendulum swing.`}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          onClick={handleClick}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleClick();
            }
          }}
          style={
            {
              "--rx": `${tilt.rx.toFixed(2)}deg`,
              "--ry": `${tilt.ry.toFixed(2)}deg`,
              "--sx": `${tilt.sx}%`,
              "--sy": `${tilt.sy}%`,
              "--sheen-o": tilt.hovering ? "1" : "0",
            } as React.CSSProperties
          }
        >
          <span className="lanyard-sheen" aria-hidden="true" />
          <div className="lanyard-slot-bar" aria-hidden="true">
            <span className="lanyard-slot-hole" />
          </div>

          <div className="lanyard-card-top">
            <span className="lanyard-pass-id">PASS // 01</span>
            <span className="lanyard-pass-status">
              <span className="lanyard-status-dot" aria-hidden="true" />
              ACTIVE
            </span>
          </div>

          <div className="lanyard-photo-frame">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={profile.image}
              alt={profile.name}
              width={800}
              height={996}
              decoding="sync"
              fetchPriority="high"
              draggable={false}
              className="lanyard-photo"
            />
          </div>

          <div className="lanyard-meta">
            <p className="lanyard-name">{profile.name.toUpperCase()}</p>
            <p className="lanyard-role">{roleLabel}</p>
            <div className="lanyard-barcode-wrap">
              <Barcode name={profile.name} />
            </div>
            <p className="lanyard-hint" aria-hidden="true">HOVER TO TILT · CLICK TO SWING</p>
          </div>
        </div>
      </div>
    </div>
  );
}
