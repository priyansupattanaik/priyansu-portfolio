"use client";

import Image from "next/image";
import { useCallback, useEffect, useId, useRef, useState } from "react";

export type EvidenceAnnotation = {
  id: string;
  label: string;
  claim: string;
  detail: string;
  /** Percentage box on the screenshot: left, top, width, height (0-100). */
  region: { x: number; y: number; w: number; h: number };
};

type EvidenceExhibitProps = {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
  annotations: readonly EvidenceAnnotation[];
  priority?: boolean;
};

type LineCoords = {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  w: number;
  h: number;
};

export function EvidenceExhibit({
  src,
  width,
  height,
  alt,
  caption,
  annotations,
  priority = false,
}: EvidenceExhibitProps) {
  const maskId = useId();
  const layoutRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const triggerRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const [pinnedId, setPinnedId] = useState<string | null>(null);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [focusId, setFocusId] = useState<string | null>(null);
  const [line, setLine] = useState<LineCoords | null>(null);

  const activeId = pinnedId ?? focusId ?? hoverId;
  const active = annotations.find((item) => item.id === activeId) ?? null;

  const computeLine = useCallback(() => {
    const layout = layoutRef.current;
    const frame = frameRef.current;
    if (!layout || !frame || !active) {
      setLine(null);
      return;
    }
    const trigger = triggerRefs.current[active.id];
    if (!trigger) {
      setLine(null);
      return;
    }
    const layoutRect = layout.getBoundingClientRect();
    const frameRect = frame.getBoundingClientRect();
    const triggerRect = trigger.getBoundingClientRect();

    // Target point: right edge (desktop) or bottom-center (mobile) of the region box
    const rx = frameRect.left - layoutRect.left + (active.region.x / 100) * frameRect.width;
    const ry = frameRect.top - layoutRect.top + (active.region.y / 100) * frameRect.height;
    const rw = (active.region.w / 100) * frameRect.width;
    const rh = (active.region.h / 100) * frameRect.height;

    const isSideBySide = triggerRect.left > frameRect.right - 20;
    if (!isSideBySide) {
      setLine(null);
      return;
    }
    const x1 = triggerRect.left - layoutRect.left - 8;
    const y1 = triggerRect.top - layoutRect.top + 14;
    const x2 = rx + rw;
    const y2 = ry + rh / 2;

    setLine({
      x1,
      y1,
      x2,
      y2,
      w: layoutRect.width,
      h: layoutRect.height,
    });
  }, [active]);

  useEffect(() => {
    const raf = window.requestAnimationFrame(computeLine);
    window.addEventListener("resize", computeLine);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", computeLine);
    };
  }, [computeLine]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPinnedId(null);
        setFocusId(null);
        setHoverId(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div ref={layoutRef} className="exhibit-layout">
      <div>
        <div
          ref={frameRef}
          className="exhibit-frame"
          data-tracing={active ? "true" : "false"}
        >
          <Image
            src={src}
            width={width}
            height={height}
            alt={alt}
            priority={priority}
            loading={priority ? undefined : "eager"}
            sizes="(min-width: 1024px) 62vw, 100vw"
          />

          <svg
            className="trace-dim-overlay"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
            data-visible={active ? "true" : "false"}
          >
            <defs>
              <mask id={maskId}>
                <rect x="0" y="0" width="100" height="100" fill="white" />
                {active ? (
                  <rect
                    x={active.region.x}
                    y={active.region.y}
                    width={active.region.w}
                    height={active.region.h}
                    fill="black"
                  />
                ) : null}
              </mask>
            </defs>
            <rect
              x="0"
              y="0"
              width="100"
              height="100"
              fill="rgba(11, 14, 20, 0.52)"
              mask={`url(#${maskId})`}
            />
          </svg>

          {active ? (
            <div
              className="trace-region-box"
              aria-hidden="true"
              style={{
                left: `${active.region.x}%`,
                top: `${active.region.y}%`,
                width: `${active.region.w}%`,
                height: `${active.region.h}%`,
              }}
            />
          ) : null}

          {annotations.map((item, idx) => {
            const isActive = active?.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className="trace-pin"
                data-active={isActive ? "true" : "false"}
                aria-label={`Highlight ${item.label}: ${item.claim}`}
                aria-pressed={pinnedId === item.id}
                style={{
                  left: `${item.region.x}%`,
                  top: `${item.region.y}%`,
                }}
                onMouseEnter={() => setHoverId(item.id)}
                onMouseLeave={() => setHoverId((prev) => (prev === item.id ? null : prev))}
                onFocus={() => setFocusId(item.id)}
                onBlur={() => setFocusId((prev) => (prev === item.id ? null : prev))}
                onClick={() => setPinnedId((prev) => (prev === item.id ? null : item.id))}
              >
                {String.fromCharCode(65 + idx)}
              </button>
            );
          })}
        </div>

        <div className="exhibit-caption-bar">
          <span>{caption}</span>
          <span>{active ? `Tracing: ${active.label}` : "Hover, focus, or tap a claim to trace"}</span>
        </div>
      </div>

      <ol
        className="exhibit-claims"
        aria-label="Evidence annotations"
        style={{ listStyle: "none", margin: 0, padding: 0 }}
      >
        {annotations.map((item, idx) => {
          const isActive = active?.id === item.id;
          return (
            <li
              key={item.id}
              className="exhibit-claim-item"
              data-active={isActive ? "true" : "false"}
            >
              <button
                ref={(el) => {
                  triggerRefs.current[item.id] = el;
                }}
                type="button"
                className="exhibit-claim-trigger"
                aria-pressed={pinnedId === item.id}
                onMouseEnter={() => setHoverId(item.id)}
                onMouseLeave={() => setHoverId((prev) => (prev === item.id ? null : prev))}
                onFocus={() => setFocusId(item.id)}
                onBlur={() => setFocusId((prev) => (prev === item.id ? null : prev))}
                onClick={() => setPinnedId((prev) => (prev === item.id ? null : item.id))}
              >
                <span className="exhibit-claim-marker" aria-hidden="true">
                  {String.fromCharCode(65 + idx)}
                </span>
                <span className="exhibit-claim-title-text">{item.claim}</span>
              </button>
              <p className="exhibit-claim-body">{item.detail}</p>
            </li>
          );
        })}
      </ol>

      {line && active ? (
        <svg
          className="trace-connector-svg"
          width={line.w}
          height={line.h}
          viewBox={`0 0 ${line.w} ${line.h}`}
          aria-hidden="true"
        >
          <line
            className="trace-connector-line"
            x1={line.x1}
            y1={line.y1}
            x2={line.x2}
            y2={line.y2}
          />
          <circle cx={line.x2} cy={line.y2} r="3.5" fill="var(--evidence)" />
        </svg>
      ) : null}
    </div>
  );
}
