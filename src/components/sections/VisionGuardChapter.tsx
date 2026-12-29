"use client";

import type { KeyboardEvent as ReactKeyboardEvent } from "react";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { visionGuardProject } from "@/content/projects";
import { GitHubMark } from "@/components/connect/glyphs";
import { Button } from "@/components/ui/Button";
import { ProjectLogo } from "./ProjectLogo";
import type {
  VisionGuardBeat,
  VisionGuardCarBox,
  VisionGuardProjectedBox,
  VisionGuardSceneHandle,
  VisionGuardZoneLabelPos,
} from "@/lib/visionGuardScene";
import { BEATS, TIMELINE_EVENTS } from "@/lib/visionGuardScene";
import "@/styles/vision-guard-showcase.css";

const SIM_DURATION = 24.0;

const FRAME_STRIP_ITEMS = [
  { ts: "00:01.7", status: "Kept", dup: false, active: false },
  { ts: "00:01.8", status: "Duplicate dropped", dup: true, active: false },
  { ts: "00:01.9", status: "Kept", dup: false, active: false },
  { ts: "00:02.0", status: "Kept (active)", dup: false, active: true },
  { ts: "00:02.1", status: "Duplicate dropped", dup: true, active: false },
  { ts: "00:02.2", status: "Kept", dup: false, active: false },
] as const;

function fmtTime(sec: number): string {
  const tenthsTotal = Math.round(Math.max(0, sec) * 10);
  const whole = Math.floor(tenthsTotal / 10);
  const tenths = tenthsTotal % 10;
  return `00:${String(whole).padStart(2, "0")}.${tenths}`;
}

function useReducedMotion(): boolean {
  return useSyncExternalStore(
    (onStoreChange) => {
      const media = window.matchMedia("(prefers-reduced-motion: reduce)");
      media.addEventListener("change", onStoreChange);
      return () => media.removeEventListener("change", onStoreChange);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => true,
  );
}

interface OverlaySnapshot {
  beatIdx: number;
  boxes: VisionGuardProjectedBox[];
  carBoxes: VisionGuardCarBox[];
  zoneLabelPos: VisionGuardZoneLabelPos | null;
  stageWidth: number;
  stageHeight: number;
}

export function VisionGuardChapter() {
  const reducedMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<VisionGuardSceneHandle | null>(null);
  const scrubbingRef = useRef(false);

  const [armed, setArmed] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [beatIdx, setBeatIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [simTime, setSimTime] = useState(BEATS[0].time);
  const [overlay, setOverlay] = useState<OverlaySnapshot>({
    beatIdx: 0,
    boxes: [],
    carBoxes: [],
    zoneLabelPos: null,
    stageWidth: 960,
    stageHeight: 480,
  });

  const beat: VisionGuardBeat = BEATS[beatIdx] ?? BEATS[0];

  // Lazy-arm WebGL only when near the viewport so we never spin up a second scene beside the hero
  useEffect(() => {
    const node = rootRef.current;
    if (!node || armed) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setArmed(true);
          observer.disconnect();
        }
      },
      { rootMargin: "320px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [armed]);

  // Mount / destroy WebGL scene and release GPU resources on unmount
  useEffect(() => {
    if (!armed) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    let cancelled = false;
    let instance: VisionGuardSceneHandle | null = null;

    void import("@/lib/visionGuardScene").then(({ createVisionGuardScene }) => {
      if (cancelled) return;
      instance = createVisionGuardScene(canvas, {
        initialReducedMotion: reducedMotion,
        onFallback: () => setFallback(true),
        onFrameUpdate: (u) => {
          setBeatIdx((prev) => (prev === u.beatIdx ? prev : u.beatIdx));
          setPlaying((prev) => (prev === u.playing ? prev : u.playing));
          if (!scrubbingRef.current) setSimTime(u.simTime);
          setOverlay({
            beatIdx: u.beatIdx,
            boxes: u.boxes,
            carBoxes: u.carBoxes,
            zoneLabelPos: u.zoneLabelPos,
            stageWidth: u.stageWidth,
            stageHeight: u.stageHeight,
          });
        },
      });
      sceneRef.current = instance;
      (window as unknown as { __vgScene?: VisionGuardSceneHandle }).__vgScene = instance;
    });

    return () => {
      cancelled = true;
      if (instance) {
        instance.destroy();
        if (sceneRef.current === instance) sceneRef.current = null;
      }
    };
  }, [armed, reducedMotion]);

  // Pause rendering when scrolled offscreen
  useEffect(() => {
    if (!armed) return undefined;
    const stage = stageRef.current;
    if (!stage) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        sceneRef.current?.setVisible(Boolean(entry?.isIntersecting));
      },
      { threshold: 0.05 },
    );
    observer.observe(stage);
    return () => observer.disconnect();
  }, [armed]);

  const handleSelectBeat = useCallback((idx: number) => {
    if (sceneRef.current) {
      sceneRef.current.setBeat(idx, true);
    } else {
      const target = BEATS[idx] ?? BEATS[0];
      setBeatIdx(target.index);
      setSimTime(target.time);
      setPlaying(false);
    }
  }, []);

  const handleTogglePlay = useCallback(() => {
    if (!sceneRef.current) return;
    const next = !sceneRef.current.getDebugState().playing;
    sceneRef.current.setPlaying(next);
  }, []);

  // Keyboard shortcuts strictly scoped to the focused showcase container
  const handleKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLDivElement>) => {
      if (event.altKey || event.metaKey || event.ctrlKey) return;
      const target = event.target;
      if (target instanceof HTMLInputElement && target.type === "range") return;

      if (event.key >= "1" && event.key <= "6") {
        event.preventDefault();
        event.stopPropagation();
        handleSelectBeat(Number(event.key) - 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        event.stopPropagation();
        handleSelectBeat((beatIdx + 1) % BEATS.length);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        event.stopPropagation();
        handleSelectBeat((beatIdx - 1 + BEATS.length) % BEATS.length);
      } else if (event.key === " " && !(target instanceof HTMLButtonElement) && !(target instanceof HTMLAnchorElement)) {
        event.preventDefault();
        event.stopPropagation();
        handleTogglePlay();
      }
    },
    [beatIdx, handleSelectBeat, handleTogglePlay],
  );

  const stageWidth = overlay.stageWidth;
  const stageHeight = overlay.stageHeight;
  const showOverlay = overlay.beatIdx !== 0 && overlay.beatIdx !== 5;
  const hint =
    beat.index === 1 || beat.index === 2
      ? "Tip: move pointer over or tap another person in the street to shift focus."
      : "When focused here, use keys 1–6 or arrow keys to step through the pipeline.";

  return (
    <article
      id="vision-guard-ai"
      className="vg-chapter"
      ref={rootRef}
      data-vg-showcase="true"
      aria-labelledby="vg-chapter-title"
      tabIndex={-1}
      onKeyDown={handleKeyDown}
    >
      <div className="wrap vg-chapter-inner">
        <header className="vg-chapter-header">
          <div className="vg-chapter-head-copy">
            <div className="vg-chapter-title-row">
              <span className="numeral">05</span>
              <ProjectLogo project={visionGuardProject} />
              <h3 className="vg-chapter-title" id="vg-chapter-title">
                {visionGuardProject.name}
              </h3>
            </div>
            <p className="vg-chapter-subtitle">
              Search CCTV footage in plain English and get timestamped evidence—or a clear refusal when the clip has none.
            </p>
          </div>
          {visionGuardProject.repo ? (
            <div className="vg-chapter-actions">
              <Button
                href={visionGuardProject.repo}
                external
                tone="card"
                icon
                className="repo-btn"
                ariaLabel="Vision Guard AI on GitHub"
              >
                <GitHubMark />
              </Button>
            </div>
          ) : null}
        </header>

        <div className="vg-workspace">
          <div className="vg-story-panel" aria-live="polite">
            <div>
              <div className={`vg-beat-kicker${beat.refused ? " is-refused" : ""}`}>
                Stage {beat.num} &middot; {beat.stageLabel}
              </div>
              <h4 className="vg-beat-heading">{beat.title}</h4>
              <p className="vg-beat-body">{beat.body}</p>

              {beat.id === "evidence" ? (
                <ul className="vg-event-list">
                  {TIMELINE_EVENTS.map((ev) => (
                    <li key={ev.label} className="vg-event-item">
                      <span className="vg-event-time">{fmtTime(ev.time)}</span>
                      <span>
                        <strong>{ev.label}:</strong> {ev.detail}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : null}

              {beat.query ? (
                <div className={`vg-detail${beat.refused ? " is-refused" : ""}`}>
                  {beat.route ? <div className="vg-route">{beat.route}</div> : null}
                  <div className="vg-qa-q">&ldquo;{beat.query}&rdquo;</div>
                  <div className="vg-qa-a">{beat.answer}</div>
                  {beat.unverifiedNote ? <div className="vg-unverified">{beat.unverifiedNote}</div> : null}
                </div>
              ) : null}
            </div>
            <p className="vg-stage-hint">{hint}</p>
          </div>

          <div
            className={`vg-canvas-box${fallback ? " is-fallback" : ""}`}
            ref={stageRef}
            onPointerMove={(e) => sceneRef.current?.setPointer(e.clientX, e.clientY, e.pointerType === "touch")}
            onPointerDown={(e) => {
              if (e.pointerType === "touch" || e.button === 0) {
                sceneRef.current?.triggerTap(e.clientX, e.clientY);
              }
            }}
          >
            <div className="vg-fallback" aria-hidden="true">
              {fallback ? (
                <div className="vg-fallback-copy">
                  <p className="vg-fallback-title">Interactive 3D street simulation unavailable</p>
                  <p className="vg-fallback-body">
                    WebGL is disabled in this browser. Use the 6 pipeline stages below to inspect how Vision Guard reads frames,
                    detects people and vehicles, tracks Track 01 past occlusion, builds crosswalk events, routes questions, and
                    refuses unsupported claims.
                  </p>
                </div>
              ) : null}
            </div>

            <canvas
              ref={canvasRef}
              className="vg-canvas"
              aria-label="Interactive WebGL night street simulation demonstrating Vision Guard frame reading, detection, tracking, evidence building, search, and refusal"
            />
            <div className="vg-vignette" aria-hidden="true" />
            <span className="vg-disclaimer">Illustrative simulation</span>

            <div className={`vg-frame-strip${beat.id === "read" ? " is-visible" : ""}`} aria-hidden="true">
              {FRAME_STRIP_ITEMS.map((f) => (
                <div
                  key={f.ts}
                  className={`vg-frame-cell${f.dup ? " is-dup" : ""}${f.active ? " is-active" : ""}`}
                >
                  <div className="vg-frame-ts">{f.ts}</div>
                  <div className="vg-frame-status">{f.status}</div>
                </div>
              ))}
            </div>

            <svg className="vg-svg" aria-hidden="true">
              {showOverlay && overlay.beatIdx === 1
                ? overlay.carBoxes.map((cb) => (
                    <g key={cb.label}>
                      <rect
                        x={cb.x.toFixed(1)}
                        y={cb.y.toFixed(1)}
                        width={cb.w.toFixed(1)}
                        height={cb.h.toFixed(1)}
                        fill="none"
                        stroke="rgba(242, 185, 100, 0.58)"
                        strokeWidth="1.1"
                      />
                      <text
                        x={cb.x.toFixed(1)}
                        y={(cb.y - 6).toFixed(1)}
                        fill="#F5CA82"
                        fontFamily="var(--font-body-face), system-ui, sans-serif"
                        fontSize="13"
                        fontWeight="500"
                      >
                        {cb.label}
                      </text>
                    </g>
                  ))
                : null}

              {showOverlay
                ? overlay.boxes.map((b) => {
                    if (!b.visible) return null;
                    if (overlay.beatIdx !== 1 && !b.tracked) return null;
                    const c = Math.max(10, Math.min(20, Math.min(b.w, b.h) * 0.22));
                    const isPrimary = b.tracked;
                    const stroke = isPrimary ? "#B8E4FF" : "rgba(184, 228, 255, 0.65)";
                    const sw = isPrimary ? "1.5" : "1.1";
                    const innerStroke = isPrimary ? "rgba(47, 75, 255, 0.45)" : "rgba(140, 165, 200, 0.22)";
                    const label = isPrimary && overlay.beatIdx >= 2 ? `Track ${b.label}` : `Person ${b.label}`;
                    return (
                      <g key={b.id}>
                        <rect
                          x={b.x.toFixed(1)}
                          y={b.y.toFixed(1)}
                          width={b.w.toFixed(1)}
                          height={b.h.toFixed(1)}
                          fill="none"
                          stroke={innerStroke}
                          strokeWidth="1"
                        />
                        <path
                          d={`M ${b.x.toFixed(1)} ${(b.y + c).toFixed(1)} L ${b.x.toFixed(1)} ${b.y.toFixed(1)} L ${(b.x + c).toFixed(1)} ${b.y.toFixed(1)}`}
                          fill="none"
                          stroke={stroke}
                          strokeWidth={sw}
                        />
                        <path
                          d={`M ${(b.x + b.w - c).toFixed(1)} ${b.y.toFixed(1)} L ${(b.x + b.w).toFixed(1)} ${b.y.toFixed(1)} L ${(b.x + b.w).toFixed(1)} ${(b.y + c).toFixed(1)}`}
                          fill="none"
                          stroke={stroke}
                          strokeWidth={sw}
                        />
                        <path
                          d={`M ${b.x.toFixed(1)} ${(b.y + b.h - c).toFixed(1)} L ${b.x.toFixed(1)} ${(b.y + b.h).toFixed(1)} L ${(b.x + c).toFixed(1)} ${(b.y + b.h).toFixed(1)}`}
                          fill="none"
                          stroke={stroke}
                          strokeWidth={sw}
                        />
                        <path
                          d={`M ${(b.x + b.w - c).toFixed(1)} ${(b.y + b.h).toFixed(1)} L ${(b.x + b.w).toFixed(1)} ${(b.y + b.h).toFixed(1)} L ${(b.x + b.w).toFixed(1)} ${(b.y + b.h - c).toFixed(1)}`}
                          fill="none"
                          stroke={stroke}
                          strokeWidth={sw}
                        />
                        <rect
                          x={(b.x - 1).toFixed(1)}
                          y={(b.y - 24).toFixed(1)}
                          width={(label.length * 7.6 + 10).toFixed(1)}
                          height="19"
                          fill="rgba(5, 7, 12, 0.80)"
                        />
                        <text
                          x={(b.x + 4).toFixed(1)}
                          y={(b.y - 10).toFixed(1)}
                          fill={isPrimary ? "#D8F0FF" : "#C6DCF5"}
                          fontFamily="var(--font-body-face), system-ui, sans-serif"
                          fontSize="13"
                          fontWeight="500"
                        >
                          {label}
                        </text>
                      </g>
                    );
                  })
                : null}

              {showOverlay && overlay.zoneLabelPos ? (
                <g>
                  <rect
                    x={Math.max(12, Math.min(stageWidth - 135, overlay.zoneLabelPos.x)).toFixed(1)}
                    y={(Math.max(36, Math.min(stageHeight - 16, overlay.zoneLabelPos.y)) - 18).toFixed(1)}
                    width="114"
                    height="20"
                    fill="rgba(5, 7, 12, 0.82)"
                  />
                  <text
                    x={(Math.max(12, Math.min(stageWidth - 135, overlay.zoneLabelPos.x)) + 6).toFixed(1)}
                    y={(Math.max(36, Math.min(stageHeight - 16, overlay.zoneLabelPos.y)) - 4).toFixed(1)}
                    fill="#B8E4FF"
                    fontFamily="var(--font-body-face), system-ui, sans-serif"
                    fontSize="13"
                    fontWeight="500"
                  >
                    Crosswalk zone
                  </text>
                </g>
              ) : null}
            </svg>
          </div>
        </div>

        <div className="vg-controls">
          <div className="vg-timeline-row">
            <button
              type="button"
              className="vg-play-btn"
              onClick={handleTogglePlay}
              aria-label={playing ? "Pause simulation" : "Play simulation"}
            >
              {playing ? (
                <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
                  <rect x="2" y="1.5" width="3.5" height="11" />
                  <rect x="8.5" y="1.5" width="3.5" height="11" />
                </svg>
              ) : (
                <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
                  <polygon points="3,1.5 12.5,7 3,12.5" />
                </svg>
              )}
            </button>

            <div className="vg-scrubber-wrap">
              <div className="vg-track-bg" />
              <div className="vg-track-fill" style={{ width: `${((simTime / SIM_DURATION) * 100).toFixed(2)}%` }} />
              <div
                className={`vg-clip-span${beat.index === 4 ? " is-visible" : ""}`}
                title="Supporting clip 00:14.0 – 00:17.0"
              />
              {TIMELINE_EVENTS.map((ev, i) => (
                <div
                  key={ev.label}
                  className={`vg-ev-tick${beat.index === 3 || (beat.index === 4 && i === 2) ? " is-visible" : ""}${beat.index === 4 && i === 2 ? " is-match" : ""}`}
                  style={{ left: `${((ev.time / SIM_DURATION) * 100).toFixed(2)}%` }}
                  title={`${ev.label} ${fmtTime(ev.time)}`}
                />
              ))}
              <input
                type="range"
                className="vg-range"
                min={0}
                max={SIM_DURATION}
                step={0.05}
                value={Number(simTime.toFixed(2))}
                aria-label="Simulation timeline in seconds"
                onPointerDown={() => {
                  scrubbingRef.current = true;
                }}
                onPointerUp={() => {
                  scrubbingRef.current = false;
                }}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setSimTime(val);
                  sceneRef.current?.setPlaying(false);
                  sceneRef.current?.setTime(val);
                }}
              />
            </div>

            <div className="vg-clock">
              {fmtTime(simTime)} / {fmtTime(SIM_DURATION)}
            </div>
          </div>

          <nav className="vg-pipeline" aria-label="Vision Guard pipeline stages">
            {BEATS.map((b) => (
              <button
                key={b.id}
                type="button"
                className={`vg-step-btn${b.refused ? " is-refuse" : ""}`}
                aria-current={b.index === beatIdx ? "step" : undefined}
                onClick={() => handleSelectBeat(b.index)}
              >
                <span className="vg-step-top">
                  <span className="vg-step-num">{b.num}</span> {b.label}
                </span>
                <span className="vg-step-sub">{b.stageSummary}</span>
              </button>
            ))}
          </nav>

          <p className="vg-how">
            <strong>How it works:</strong> Decord frame reader &middot; YOLO11 detection &middot; BoT-SORT tracking &middot;
            SigLIP vector index &middot; LangGraph query routing &middot; Python, PyTorch &amp; Flask
          </p>
        </div>
      </div>
    </article>
  );
}
