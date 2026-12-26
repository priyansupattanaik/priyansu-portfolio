"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import "@/styles/motion-jobmapper.css";

const PINS = [
  { id: "mumbai", count: "12", x: "34%", y: "58%", delay: "0ms" },
  { id: "pune", count: "8", x: "62%", y: "34%", delay: "120ms" },
  { id: "remote", count: "5", x: "78%", y: "68%", delay: "240ms" },
] as const;

export function JobMapperFilm({ active = true }: { active?: boolean }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  const [tabHidden, setTabHidden] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const onVisibility = () => setTabHidden(document.hidden);
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMotion = () => setReducedMotion(mq.matches);
    onMotion();
    mq.addEventListener("change", onMotion);

    const node = rootRef.current;
    let io: IntersectionObserver | null = null;
    if (node && typeof IntersectionObserver === "function") {
      io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) setInView(entry.isIntersecting);
        },
        { threshold: 0.01 },
      );
      io.observe(node);
    }

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      mq.removeEventListener("change", onMotion);
      io?.disconnect();
    };
  }, []);

  const playing = active && inView && !tabHidden && !reducedMotion;

  return (
    <div
      ref={rootRef}
      className="jm-film"
      data-playing={playing ? "true" : "false"}
      data-cover=""
      role="img"
      aria-label="Job Mapper 3-beat workflow: map clusters of geocoded listings, validate the query filter with a Zod schema and return VALID 200 OK, then persist indexed rows to PostgreSQL or SQLite."
    >
      <div className="jm-topbar" aria-hidden="true">
        <div className="jm-brand">
          <span className="jm-brand-dot" />
          <span>08 / Job Mapper</span>
        </div>
        <div className="jm-phases">
          <span className="jm-phase jm-phase--1">01 Map</span>
          <span className="jm-phase jm-phase--2">02 Validate</span>
          <span className="jm-phase jm-phase--3">03 Persist</span>
        </div>
      </div>

      <div className="jm-stage" aria-hidden="true">
        <div className="jm-map">
          <div className="jm-map-grid" />
          <span className="jm-axis jm-axis-lat">19.07° N</span>
          <span className="jm-axis jm-axis-lon">72.87° E</span>
          {PINS.map((pin) => (
            <span
              key={pin.id}
              className={`jm-pin jm-pin--${pin.id}`}
              style={{ left: pin.x, top: pin.y, "--pin-delay": pin.delay } as CSSProperties}
            >
              <span className="jm-pin-ripple jm-pin-ripple--a" />
              <span className="jm-pin-ripple jm-pin-ripple--b" />
              <span className="jm-pin-dot" />
              <span className="jm-cluster">{pin.count}</span>
            </span>
          ))}
          <div className="jm-map-foot">
            <span className="jm-map-tag">Leaflet · checked filters</span>
            <span className="jm-map-count">31 listings</span>
          </div>
        </div>

        <div className="jm-panels">
          <section className="jm-panel jm-validate">
            <header className="jm-panel-head">
              <span>Zod schema</span>
              <span className="jm-panel-meta">query filter</span>
            </header>
            <div className="jm-fields">
              <div className="jm-field jm-field--1">
                <span className="jm-field-key">role</span>
                <span className="jm-field-val">Python developer</span>
                <span className="jm-check" />
              </div>
              <div className="jm-field jm-field--2">
                <span className="jm-field-key">location</span>
                <span className="jm-field-val">Mumbai</span>
                <span className="jm-check" />
              </div>
              <div className="jm-field jm-field--3">
                <span className="jm-field-key">coords</span>
                <span className="jm-field-val">19.07, 72.87</span>
                <span className="jm-check" />
              </div>
            </div>
            <div className="jm-valid">
              <span className="jm-valid-dot" />
              VALID · 200 OK
            </div>
          </section>

          <section className="jm-panel jm-persist">
            <header className="jm-panel-head">
              <span>Store</span>
              <span className="jm-panel-meta">indexed readout</span>
            </header>
            <div className="jm-db-row jm-db-row--pg">
              <span className="jm-db-name">POSTGRESQL</span>
              <span className="jm-db-state">primary · indexed</span>
            </div>
            <div className="jm-db-row jm-db-row--sqlite">
              <span className="jm-db-name">SQLITE</span>
              <span className="jm-db-state">local · indexed</span>
            </div>
            <div className="jm-index-track">
              <span className="jm-index-fill" />
            </div>
            <div className="jm-persist-foot">31 rows written · 24 ms</div>
          </section>
        </div>
      </div>
    </div>
  );
}
