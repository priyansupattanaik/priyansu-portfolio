"use client";

import type { KeyboardEvent as ReactKeyboardEvent } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import type {
  VisionGuardBeat,
  VisionGuardCarBox,
  VisionGuardProjectedBox,
  VisionGuardSceneHandle,
  VisionGuardZoneLabelPos,
} from "@/lib/visionGuardScene";
import { BEATS } from "@/lib/visionGuardScene";
import "@/styles/vision-guard-stage.css";

const SIM_DURATION = 24;
const DESKTOP_QUERY = "(min-width: 900px)";

const FRAME_STRIP = [
  { ts: "00:01.7", status: "Kept", dup: false, active: false },
  { ts: "00:01.8", status: "Dropped", dup: true, active: false },
  { ts: "00:01.9", status: "Kept", dup: false, active: false },
  { ts: "00:02.0", status: "Kept, active", dup: false, active: true },
  { ts: "00:02.1", status: "Dropped", dup: true, active: false },
  { ts: "00:02.2", status: "Kept", dup: false, active: false },
] as const;

function fmtTime(sec: number): string {
  const tenthsTotal = Math.round(Math.max(0, sec) * 10);
  return `00:${String(Math.floor(tenthsTotal / 10)).padStart(2, "0")}.${tenthsTotal % 10}`;
}


type LabelPlacement = { b: VisionGuardProjectedBox; lx: number; ly: number };

/** Place each label above its box, lifting it until it no longer overlaps a label already placed. */
function placeLabels(boxes: VisionGuardProjectedBox[], beatIdx: number): LabelPlacement[] {
  const placed: { x0: number; x1: number; y0: number; y1: number }[] = [];
  const order = [...boxes].sort((p, q) => Number(q.tracked) - Number(p.tracked) || q.y - p.y);
  const out: LabelPlacement[] = [];
  for (const b of order) {
    const text = b.tracked && beatIdx >= 2 ? `Track ${b.label}` : `Person ${b.label}`;
    const w = text.length * 7.4 + 10;
    let lx = b.x - 1;
    let ly = b.y - 9;
    for (let guard = 0; guard < 6; guard++) {
      const hit = placed.find((p) => lx < p.x1 && lx + w > p.x0 && ly - 14 < p.y1 && ly + 5 > p.y0);
      if (!hit) break;
      ly = hit.y0 - 6;
    }
    placed.push({ x0: lx, x1: lx + w, y0: ly - 14, y1: ly + 5 });
    out.push({ b, lx, ly });
  }
  return out;
}

interface OverlaySnapshot {
  beatIdx: number;
  boxes: VisionGuardProjectedBox[];
  carBoxes: VisionGuardCarBox[];
  zoneLabelPos: VisionGuardZoneLabelPos | null;
  stageWidth: number;
  stageHeight: number;
}

type Props = {
  /** Which Work layout hosts this stage: the desktop switcher screen or a mobile stack card. */
  layout: "desktop" | "mobile";
  reducedMotion: boolean;
};

/**
 * Interactive Vision Guard scene shown inside the Work switcher media area.
 * Mounts its WebGL scene only while this layout is the visible one and the stage is near
 * the viewport, and destroys it (releasing the GL context) on unmount.
 */
export function VisionGuardStage({ layout, reducedMotion }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<VisionGuardSceneHandle | null>(null);
  const scrubbingRef = useRef(false);

  const [layoutActive, setLayoutActive] = useState(false);
  const [near, setNear] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [beatIdx, setBeatIdx] = useState(0);
  const [simTime, setSimTime] = useState(BEATS[0].time);
  const [overlay, setOverlay] = useState<OverlaySnapshot>({
    beatIdx: 0,
    boxes: [],
    carBoxes: [],
    zoneLabelPos: null,
    stageWidth: 720,
    stageHeight: 400,
  });

  const beat: VisionGuardBeat = BEATS[beatIdx] ?? BEATS[0];

  // Only the layout that is actually displayed may own a scene, so at most one canvas runs.
  useEffect(() => {
    const media = window.matchMedia(DESKTOP_QUERY);
    const sync = () => setLayoutActive(layout === "desktop" ? media.matches : !media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, [layout]);

  useEffect(() => {
    const node = rootRef.current;
    if (!node) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => setNear(Boolean(entry?.isIntersecting)),
      { rootMargin: "300px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const armed = layoutActive && near;

  useEffect(() => {
    if (!armed) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    let cancelled = false;
    let fellBack = false;
    let instance: VisionGuardSceneHandle | null = null;

    const fail = () => {
      if (cancelled) return;
      fellBack = true;
      sceneRef.current = null;
      setFallback(true);
    };

    void import("@/lib/visionGuardScene")
      .then(({ createVisionGuardScene }) => {
        if (cancelled) return;
        const handle = createVisionGuardScene(canvas, {
          initialReducedMotion: reducedMotion,
          stageFraming: true,
          onFallback: fail,
          onFrameUpdate: (u) => {
            setBeatIdx((prev) => (prev === u.beatIdx ? prev : u.beatIdx));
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
        if (fellBack) {
          handle.destroy();
          return;
        }
        instance = handle;
        sceneRef.current = instance;
        (window as unknown as { __vgScene?: VisionGuardSceneHandle }).__vgScene = instance;
      })
      .catch(() => fail());

    return () => {
      cancelled = true;
      if (instance) {
        instance.destroy();
        const w = window as unknown as { __vgScene?: VisionGuardSceneHandle };
        if (w.__vgScene === instance) delete w.__vgScene;
      }
      if (sceneRef.current === instance) sceneRef.current = null;
    };
  }, [armed, reducedMotion]);

  // Once WebGL falls back, drop the scene handle so step buttons drive local state.
  useEffect(() => {
    if (fallback) sceneRef.current = null;
  }, [fallback]);

  const selectBeat = useCallback((idx: number) => {
    const target = BEATS[(idx + BEATS.length) % BEATS.length] ?? BEATS[0];
    // Jump to the step but keep the simulation running.
    if (sceneRef.current && !fallback) {
      sceneRef.current.setBeat(target.index, false);
    } else {
      setBeatIdx(target.index);
      setSimTime(target.time);
    }
  }, [fallback]);

  // Step keys live on the stage itself; project switching keeps the arrow keys.
  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    if (event.key >= "1" && event.key <= "6") {
      event.preventDefault();
      selectBeat(Number(event.key) - 1);
    }
  };

  const showOverlay = overlay.beatIdx !== 0 && overlay.beatIdx !== 5;
  const zoneX = overlay.zoneLabelPos ? Math.max(8, Math.min(overlay.stageWidth - 124, overlay.zoneLabelPos.x)) : 0;
  const zoneY = overlay.zoneLabelPos ? Math.max(34, Math.min(overlay.stageHeight - 10, overlay.zoneLabelPos.y)) : 0;

  return (
    <div
      ref={rootRef}
      className="vg-stage"
      data-layout={layout}
      data-fallback={fallback ? "true" : undefined}
      data-vg-stage=""
      role="group"
      aria-label="Vision Guard AI interactive simulation"
      onKeyDown={onKeyDown}
    >
      <div className={`vg-stage-screen${fallback ? " is-fallback" : ""}`}>
        {armed ? (
          <canvas
            ref={canvasRef}
            className="vg-stage-canvas"
            aria-label="Night street simulation: Vision Guard reads frames, detects people and vehicles, tracks one person, records events, answers a question with evidence, and refuses an unsupported question"
          />
        ) : null}
        <div className="vg-stage-fallback" aria-hidden={!fallback}>
          {fallback ? (
            <p>
              The interactive 3D scene needs WebGL, which is unavailable in this browser. The six steps below still explain how
              Vision Guard reads frames, detects, tracks, builds evidence, answers, and refuses.
            </p>
          ) : null}
        </div>
        <span className="vg-stage-note">Illustrative simulation</span>

        {!fallback && beat.id === "read" ? (
          <div className="vg-stage-frames" aria-hidden="true">
            {FRAME_STRIP.map((f) => (
              <div key={f.ts} className={`vg-stage-frame${f.dup ? " is-dup" : ""}${f.active ? " is-active" : ""}`}>
                <span className="vg-stage-frame-ts">{f.ts}</span>
                <span className="vg-stage-frame-status">{f.status}</span><span className="vg-stage-frame-short">{f.dup ? "Dropped" : f.active ? "Active" : "Kept"}</span>
              </div>
            ))}
          </div>
        ) : null}

        {fallback ? null : (
        <svg className="vg-stage-svg" aria-hidden="true">
          {showOverlay && overlay.beatIdx === 1
            ? overlay.carBoxes.map((cb) => (
                <g key={cb.label}>
                  <rect x={cb.x} y={cb.y} width={cb.w} height={cb.h} fill="none" stroke="rgba(242, 185, 100, 0.6)" strokeWidth="1.1" />
                  <text x={cb.x} y={cb.y - 6} fill="#F5CA82" fontSize="13" fontWeight="500">{cb.label}</text>
                </g>
              ))
            : null}
          {showOverlay
            ? placeLabels(overlay.boxes.filter((b) => b.visible && (overlay.beatIdx === 1 || b.tracked)), overlay.beatIdx).map(({ b, lx, ly }) => {
                if (!b.visible) return null;
                if (overlay.beatIdx !== 1 && !b.tracked) return null;
                const c = Math.max(9, Math.min(18, Math.min(b.w, b.h) * 0.22));
                const primary = b.tracked;
                const stroke = primary ? "#B8E4FF" : "rgba(184, 228, 255, 0.65)";
                const sw = primary ? 1.5 : 1.1;
                const label = primary && overlay.beatIdx >= 2 ? `Track ${b.label}` : `Person ${b.label}`;
                void label;
                const { x, y, w, h } = b;
                return (
                  <g key={b.id}>
                    <path d={`M ${x} ${y + c} L ${x} ${y} L ${x + c} ${y}`} fill="none" stroke={stroke} strokeWidth={sw} />
                    <path d={`M ${x + w - c} ${y} L ${x + w} ${y} L ${x + w} ${y + c}`} fill="none" stroke={stroke} strokeWidth={sw} />
                    <path d={`M ${x} ${y + h - c} L ${x} ${y + h} L ${x + c} ${y + h}`} fill="none" stroke={stroke} strokeWidth={sw} />
                    <path d={`M ${x + w - c} ${y + h} L ${x + w} ${y + h} L ${x + w} ${y + h - c}`} fill="none" stroke={stroke} strokeWidth={sw} />
                    <rect x={lx - 1} y={ly - 14} width={label.length * 7.4 + 10} height="19" fill="rgba(5, 7, 12, 0.8)" />
                    <text x={lx + 4} y={ly} fill={primary ? "#D8F0FF" : "#C6DCF5"} fontSize="13" fontWeight="500">{label}</text>
                  </g>
                );
              })
            : null}
          {showOverlay && overlay.zoneLabelPos ? (
            <g>
              <rect x={zoneX} y={zoneY - 18} width="114" height="20" fill="rgba(5, 7, 12, 0.82)" />
              <text x={zoneX + 6} y={zoneY - 4} fill="#B8E4FF" fontSize="13" fontWeight="500">Crosswalk zone</text>
            </g>
          ) : null}
        </svg>
        )}
      </div>

      <div className="vg-stage-controls">
        <div className="vg-stage-row">
          <div className="vg-stage-scrub">
            <div className="vg-stage-track" aria-hidden="true" />
            <div className="vg-stage-fill" style={{ width: `${((simTime / SIM_DURATION) * 100).toFixed(2)}%` }} aria-hidden="true" />
            <input
              type="range"
              className="vg-stage-range"
              min={0}
              max={SIM_DURATION}
              step={0.05}
              value={Number(simTime.toFixed(2))}
              aria-label="Simulation timeline in seconds"
              aria-valuetext={fmtTime(simTime)}
              onPointerDown={() => { scrubbingRef.current = true; }}
              onPointerUp={() => { scrubbingRef.current = false; }}
              onChange={(e) => {
                const val = Number(e.target.value);
                setSimTime(val);
                sceneRef.current?.setTime(val);
              }}
            />
          </div>
          <span className="vg-stage-clock">{fmtTime(simTime)}</span>
          <div className="vg-stage-steps" role="group" aria-label="Pipeline steps">
            {BEATS.map((b) => (
              <button
                key={b.id}
                type="button"
                className="vg-stage-step"
                aria-pressed={b.index === beatIdx}
                aria-label={`Step ${b.num}: ${b.label}`}
                onClick={() => selectBeat(b.index)}
              >
                <span aria-hidden="true">{b.num}</span>
                <span className="vg-stage-step-name">{b.label}</span><span className="vg-stage-step-short">{b.id === "ask" ? "Ask" : b.id === "evidence" ? "Events" : b.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="vg-stage-caption" aria-live="polite">
          <p className="vg-stage-caption-title">
            <span className="vg-stage-caption-num">{beat.num}</span> {beat.title}
          </p>
          {beat.query ? (
            <p className="vg-stage-caption-text">
              <span className="vg-stage-q">&ldquo;{beat.query}&rdquo;</span>{" "}
              <span className={beat.refused ? "vg-stage-a is-refused" : "vg-stage-a"}>{beat.answer?.split(" Supporting clip window:")[0]}</span>
            </p>
          ) : (
            <p className="vg-stage-caption-text">{beat.body}</p>
          )}
        </div>
      </div>
    </div>
  );
}
