"use client";

import Image from "next/image";
import type { KeyboardEvent as ReactKeyboardEvent, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import type { Project } from "@/content/projects";
import { projects } from "@/content/projects";
import { createSpring, ribbonLayout, stepSpring } from "@/lib/workRibbon";
import { createRibbonGl, type RibbonGl } from "@/lib/workRibbonGl";
import { VisionGuardStage } from "./VisionGuardStage";

const FILM_REV = "?v=8";
const VISION = "vision-guard-ai";
const HOLD_SECONDS = 2.7;

function posterUrl(project: Project) {
  if (project.slug === VISION) return "/projects/projectLogos/vision-guard-logo-animated.svg";
  return `/projects/films/${project.slug}-poster.webp${FILM_REV}`;
}

function filmSources(slug: string) {
  return (
    <>
      <source src={`/projects/films/${slug}.webm${FILM_REV}`} type="video/webm" />
      <source src={`/projects/films/${slug}.mp4${FILM_REV}`} type="video/mp4" />
    </>
  );
}

type Props = {
  reduced: boolean;
  desktop: boolean;
  detail: (project: Project) => ReactNode;
};

export function WorkRibbon({ reduced, desktop, detail }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  const liveRef = useRef<HTMLDivElement>(null);
  const hits = useRef<(HTMLButtonElement | null)[]>([]);
  const names = useRef<(HTMLButtonElement | null)[]>([]);
  const spring = useRef(createSpring(0));
  const selectedRef = useRef(0);
  const reducedRef = useRef(reduced);
  const hold = useRef(0);
  const pauseHold = useRef(false);
  const glRef = useRef<RibbonGl | null>(null);
  const wakeRef = useRef<() => void>(() => {});
  const [selected, setSelected] = useState(0);
  const [showLive, setShowLive] = useState(false);
  const [glOn, setGlOn] = useState(false);
  const project = projects[selected] ?? projects[0];

  useEffect(() => {
    reducedRef.current = reduced;
    if (reduced) {
      spring.current.target = 0;
      spring.current.value = 0;
      spring.current.velocity = 0;
    }
  }, [reduced]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return undefined;
    let disposed = false;
    let glReady: RibbonGl | null = null;
    let frame = 0;
    let last = performance.now();
    let geom = "";
    let live = false;
    const plated = new Set<number>();

    const place = (width: number) => {
      const open = spring.current.value;
      const detailEl = detailRef.current;
      const detailH = detailEl ? detailEl.scrollHeight : 220;
      const layout = ribbonLayout(width, open, selectedRef.current, projects.length, detailH);
      stage.style.height = `${layout.stageH}px`;
      stage.style.setProperty("--rest-h", `${layout.restH}px`);
      const root = rootRef.current;
      if (root) root.style.setProperty("--ribbon-gap", `${layout.gap}px`);
      const geomKey = `${layout.restW.toFixed(2)}|${layout.gap}`;
      const geomChanged = geomKey !== geom;
      geom = geomKey;
      layout.rects.forEach((rect, index) => {
        const hit = hits.current[index];
        if (!hit) return;
        const restX = index * (layout.restW + layout.gap);
        const scale = rect.w / layout.restW;
        if (geomChanged) {
          hit.style.left = `${restX}px`;
          hit.style.width = `${layout.restW}px`;
          hit.style.height = `${layout.restH}px`;
        }
        hit.style.transform = `translate3d(${rect.x - restX}px, ${rect.y}px, 0) scale(${scale})`;
        const visionOpen = projects[selectedRef.current]?.slug === "vision-guard-ai" && open > 0.75;
        hit.style.opacity = glReady ? "1" : String(rect.alpha);
        hit.style.zIndex = index === selectedRef.current && open > 0.08 ? "4" : "2";
        hit.style.pointerEvents = index === selectedRef.current && visionOpen ? "none" : "auto";
      });
      if (detailEl) {
        detailEl.style.top = `${layout.detailTop}px`;
        detailEl.style.opacity = String(1 - Math.min(1, Math.max(0, open)));
        detailEl.inert = open > 0.28;
      }
      const live = liveRef.current;
      if (live) {
        const picked = layout.rects[selectedRef.current];
        if (picked) {
          live.style.width = `${picked.w}px`;
          live.style.height = `${picked.h}px`;
          live.style.transform = `translate3d(${picked.x}px, ${picked.y}px, 0)`;
        }
        const fade = open < 0.72 ? 0 : Math.min(1, (open - 0.72) / 0.22);
        live.style.opacity = String(fade);
      }
      stage.dataset.placed = "true";
      const tilt = open > 0.02 && open < 0.7 ? Math.sin((open / 0.7) * Math.PI) * 0.035 : 0;
      glReady?.resize(width, layout.stageH);
      glReady?.draw(layout.rects, tilt);
      return layout;
    };

    const syncLive = () => {
      const motion = spring.current;
      const reveal = motion.target === 1 && motion.value > 0.74;
      const hide = motion.target === 0 && motion.value < 0.2;
      const next = reveal ? true : hide ? false : live;
      if (next === live) return;
      live = next;
      setShowLive(next);
    };

    const moving = () => {
      const motion = spring.current;
      return Math.abs(motion.value - motion.target) > 0.0008 || Math.abs(motion.velocity) > 0.008 || motion.target === 1;
    };

    const tick = (now: number) => {
      frame = 0;
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      const motion = spring.current;
      stepSpring(motion, dt, reducedRef.current);
      const width = stage.clientWidth;
      if (width > 0) place(width);
      const settled = motion.target === 1 && motion.value > 0.985;
      if (settled && !pauseHold.current && !reducedRef.current) hold.current += dt;
      else if (!settled || pauseHold.current) hold.current = 0;
      if (hold.current > HOLD_SECONDS) {
        motion.target = 0;
        hold.current = 0;
      }
      syncLive();
      if (!disposed && moving()) frame = requestAnimationFrame(tick);
    };

    const kick = () => {
      if (frame || disposed) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    wakeRef.current = kick;

    const revealPlate = (index: number) => {
      plated.add(index);
      if (!glReady || stage.clientWidth <= 0) return;
      place(stage.clientWidth);
      hits.current[index]?.setAttribute("data-plate", "on");
    };
    void createRibbonGl(canvas, projects.map(posterUrl), revealPlate).then((next) => {
      if (disposed) {
        next?.dispose();
        return;
      }
      glReady = next;
      glRef.current = next;
      setGlOn(Boolean(next) && !next?.lost());
      plated.forEach(revealPlate);
      if (stage.clientWidth > 0) place(stage.clientWidth);
    });

    kick();
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const active = document.activeElement;
      if (active instanceof HTMLInputElement || active instanceof HTMLTextAreaElement || active instanceof HTMLSelectElement) return;
      if (spring.current.target === 0 && spring.current.value < 0.02) return;
      spring.current.target = 0;
      hold.current = 0;
      kick();
    };
    window.addEventListener("keydown", onKey);
    const observer = new ResizeObserver(() => {
      if (stage.clientWidth > 0) place(stage.clientWidth);
    });
    observer.observe(stage);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", onKey);
      observer.disconnect();
      wakeRef.current = () => {};
      glReady?.dispose();
      glRef.current = null;
    };
  }, []);

  const choose = (index: number) => {
    const motion = spring.current;
    if (reducedRef.current) {
      selectedRef.current = index;
      setSelected(index);
      names.current[index]?.focus();
      return;
    }
    if (selectedRef.current === index && motion.target === 1) {
      motion.target = 0;
      hold.current = 0;
      return;
    }
    selectedRef.current = index;
    motion.target = 1;
    hold.current = 0;
    setSelected(index);
    wakeRef.current();
  };

  const onTabsKey = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    const count = projects.length;
    let next: number | null = null;
    if (event.key === "ArrowRight") next = (selected + 1) % count;
    else if (event.key === "ArrowLeft") next = (selected - 1 + count) % count;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = count - 1;
    else if (event.key === "Escape") {
      spring.current.target = 0;
      hold.current = 0;
      wakeRef.current();
      return;
    }
    if (next === null) return;
    event.preventDefault();
    choose(next);
    names.current[next]?.focus();
  };

  const onStagePointer = (event: React.PointerEvent<HTMLDivElement>) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    pauseHold.current = Boolean(target.closest("a, .vg-stage-controls, .vg-stage-range, .ribbon-detail a, .ribbon-detail button"));
  };

  return (
    <div className="ribbon" ref={rootRef} data-gl={glOn ? "on" : "off"} data-motion={reduced ? "still" : "play"}>
      <div className="ribbon-names" role="tablist" aria-label="Projects" onKeyDown={onTabsKey}>
        {projects.map((item, index) => {
          const on = index === selected;
          return (
            <button
              key={item.slug}
              ref={(node) => { names.current[index] = node; }}
              type="button"
              role="tab"
              className="ribbon-name"
              aria-selected={on}
              aria-controls="ribbon-panel"
              tabIndex={on ? 0 : -1}
              onClick={() => choose(index)}
            >
              <span className="numeral">{item.numeral}</span>
              <span className="ribbon-name-text">{item.name}</span>
            </button>
          );
        })}
      </div>
      <div
        className="ribbon-stage"
        ref={stageRef}
        onPointerMove={onStagePointer}
        onPointerLeave={() => { pauseHold.current = false; }}
      >
        <canvas ref={canvasRef} className="ribbon-gl" aria-hidden="true" />
        {projects.map((item, index) => (
          <button
            key={item.slug}
            ref={(node) => { hits.current[index] = node; }}
            type="button"
            className="ribbon-hit"
            tabIndex={-1}
            aria-hidden="true"
            onClick={() => choose(index)}
          >
            <Image src={posterUrl(item)} alt="" fill unoptimized draggable={false} sizes="20vw" />
          </button>
        ))}
        <div className="ribbon-live" ref={liveRef}>
          {showLive && project.slug === VISION ? (
            <VisionGuardStage layout={desktop ? "desktop" : "mobile"} reducedMotion={reduced} />
          ) : null}
          {showLive && project.slug !== VISION ? (
            <video
              className="ribbon-video"
              autoPlay={!reduced}
              loop
              muted
              playsInline
              preload="auto"
              poster={posterUrl(project)}
              aria-label={`${project.name} looping product film`}
            >
              {filmSources(project.slug)}
            </video>
          ) : null}
        </div>
        <div className="ribbon-detail" ref={detailRef} id="ribbon-panel" role="tabpanel" data-lenis-prevent="">
          {detail(project)}
        </div>
      </div>
    </div>
  );
}
