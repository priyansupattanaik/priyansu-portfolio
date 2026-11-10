"use client";

import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type PointerEvent } from "react";
import { profile } from "@/content/profile";
import { tokenNumber } from "@/components/motion/config";
import { Barcode } from "./Barcode";

type Limits = { x: number; y: number; stiff: number; damp: number; elastic: number; div: number; rot: number };

let limitCache: Limits | null = null;

function readLimits() {
  if (!limitCache) {
    limitCache = {
      x: tokenNumber("--drag-x") || 80,
      y: tokenNumber("--drag-y") || 120,
      stiff: tokenNumber("--spring-stiff") || 220,
      damp: tokenNumber("--spring-damp") || 18,
      elastic: tokenNumber("--drag-elastic") || 0.35,
      div: tokenNumber("--drag-div") || 12,
      rot: tokenNumber("--drag-rot") || 8,
    };
  }
  return limitCache;
}

function useLimits() {
  return useSyncExternalStore(() => () => {}, readLimits, () => null);
}

export function IdBadge() {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const sheenX = useMotionValue("50%");
  const sheenY = useMotionValue("20%");
  const limits = useLimits();
  const dropRef = useRef<HTMLDivElement>(null);
  const [dragX, setDragX] = useState<number>(80);
  const [live, setLive] = useState(false);

  function armLive() {
    if (reduce) return;
    setLive(true);
  }

  function disarmLive() {
    if (document.querySelector("[data-badge][data-dragging]")) return;
    resetTilt();
    setLive(false);
  }

  useEffect(() => {
    function updateDragConstraints() {
      x.set(0);
      y.set(0);
      document.querySelector("[data-badge]")?.removeAttribute("data-dragging");

      const badgeW = dropRef.current?.offsetWidth || 300;
      const vw = window.innerWidth;
      const calculated = Math.max(0, Math.min(80, (vw - badgeW) / 2 - 8));
      setDragX(calculated);
    }

    updateDragConstraints();
    window.addEventListener("resize", updateDragConstraints);
    return () => window.removeEventListener("resize", updateDragConstraints);
  }, [x, y]);

  const rotate = useTransform(x, (value) => {
    const div = limits?.div || 12;
    const max = limits?.rot || 8;
    return Math.max(-max, Math.min(max, value / div));
  });

  function pointerTilt(event: PointerEvent<HTMLDivElement>) {
    if (reduce) return;
    const box = event.currentTarget.getBoundingClientRect();
    const px = Math.max(-0.5, Math.min(0.5, (event.clientX - box.left) / box.width - 0.5));
    const py = Math.max(-0.5, Math.min(0.5, (event.clientY - box.top) / box.height - 0.5));
    tiltY.set(px * 20);
    tiltX.set(-py * 20);
    sheenX.set(`${(px + 0.5) * 100}%`);
    sheenY.set(`${(py + 0.5) * 100}%`);
  }

  function resetTilt() {
    const spring = { type: "spring" as const, stiffness: limits?.stiff || 220, damping: limits?.damp || 18 };
    void animate(tiltX, 0, spring);
    void animate(tiltY, 0, spring);
    sheenX.set("50%");
    sheenY.set("20%");
  }

  function springHome() {
    if (!limits) return;
    const spring = { type: "spring" as const, stiffness: limits.stiff, damping: limits.damp };
    void Promise.all([animate(x, 0, spring).finished, animate(y, 0, spring).finished]).then(() => {
      document.querySelector("[data-badge]")?.removeAttribute("data-dragging");
      resetTilt();
    });
  }

  function nudge(dx: number, dy: number) {
    if (!limits || reduce) return;
    const nx = Math.max(-dragX, Math.min(dragX, x.get() + dx));
    const ny = Math.max(0, Math.min(limits.y, y.get() + dy));
    x.set(nx);
    y.set(ny);
    document.querySelector<HTMLElement>("[data-badge]")?.setAttribute("data-dragging", "true");
    window.dispatchEvent(new Event("carddesk:badge-move"));
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      event.currentTarget.setAttribute("data-press", "true");
    }
    if (event.key === "Escape") {
      x.set(0);
      y.set(0);
      resetTilt();
      document.querySelector("[data-badge]")?.removeAttribute("data-dragging");
      window.dispatchEvent(new Event("carddesk:badge-move"));
    }
    const step = event.shiftKey ? 20 : 12;
    const arrows: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    const delta = arrows[event.key];
    if (delta) {
      event.preventDefault();
      nudge(delta[0], delta[1]);
    }
  }

  function onKeyUp(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Enter" || event.key === " ") event.currentTarget.removeAttribute("data-press");
    if (event.key === "ArrowLeft" || event.key === "ArrowRight" || event.key === "ArrowUp" || event.key === "ArrowDown") {
      springHome();
    }
  }

  return (
    <div ref={dropRef} className="badge-drop" {...(live && !reduce ? { "data-live": "true" } : {})}>
      <motion.div
        className="badge-drag"
        data-badge=""
        {...(live && !reduce ? { "data-live": "true" } : {})}
        role="group"
        aria-label="ID badge: Priyansu Pattanaik, AI Engineer. Drag or use arrow keys to move, press Enter for press feedback."
        tabIndex={0}
        drag={Boolean(limits) && !reduce}
        dragMomentum={false}
        dragElastic={limits?.elastic ?? 0}
        dragConstraints={limits ? { left: -dragX, right: dragX, top: 0, bottom: limits.y } : undefined}
        style={live && !reduce
          ? { x, y, rotate, rotateX: tiltX, rotateY: tiltY, transformPerspective: 800 }
          : { x, y, rotate }}
        onPointerDown={armLive}
        onPointerMove={(event) => { armLive(); pointerTilt(event); }}
        onPointerLeave={disarmLive}
        onFocus={armLive}
        onKeyDown={onKeyDown}
        onKeyUp={onKeyUp}
        onDragStart={() => {
          document.querySelector<HTMLElement>("[data-badge]")?.setAttribute("data-dragging", "true");
          window.dispatchEvent(new Event("carddesk:badge-move"));
        }}
        onDrag={() => {
          window.dispatchEvent(new Event("carddesk:badge-move"));
        }}
        onDragEnd={() => {
          springHome();
        }}
      >
        <div className="badge-sway">
          <div className="badge lift" data-sh="8" data-r="24">
            <span className="lift-s" data-shadow="" aria-hidden="true" />
            <div className="badge-face">
              <motion.span className="badge-sheen" data-decor="" aria-hidden="true" style={{ backgroundPositionX: sheenX, backgroundPositionY: sheenY }} />
              <div className="badge-strip">
                <div id="badge-slot" className="slot" data-slot="" />
              </div>
              <div className="badge-photo">
                {/* native img: already-compressed WebP, sync decode for LCP */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={profile.image}
                  alt={profile.name}
                  width={800}
                  height={996}
                  decoding="sync"
                  fetchPriority="high"
                  draggable={false}
                  className="badge-id-photo"
                />
              </div>
              <div className="badge-meta">
                <p className="badge-name">{profile.name.toUpperCase()}</p>
                <p className="badge-role">AI Engineer</p>
                <Barcode name={profile.name} />
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
