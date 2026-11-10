"use client";

import { useEffect, useRef } from "react";

const SEGMENTS = 8;
const GRAVITY = 0.42;
const DAMPING = 0.985;
const ITERATIONS = 5;
const SAG = 1.18;
const MAX_STRETCH = 1.15;
const SLEEP_PX = 0.18;
const SLEEP_FRAMES = 10;

type Pt = { x: number; y: number; ox: number; oy: number };

function hypot(ax: number, ay: number, bx: number, by: number) {
  return Math.hypot(bx - ax, by - ay);
}

function sagDepth(total: number, hang: number) {
  const half = total / 2;
  const mid = hang / 2;
  if (half <= mid) return 0;
  return Math.sqrt(half * half - mid * mid) * 0.92;
}

function drapePoint(i: number, n: number, hx: number, hy: number, sx: number, sy: number, sag: number) {
  const t = i / (n - 1);
  return {
    x: hx + (sx - hx) * t,
    y: hy + (sy - hy) * t + Math.sin(Math.PI * t) * sag,
  };
}

function catmullRomPath(pts: Pt[]) {
  if (pts.length < 2) return "";
  let d = `M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)} ${c2x.toFixed(2)} ${c2y.toFixed(2)} ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return d;
}

function staticPath(hx: number, hy: number, sx: number, sy: number) {
  const mx = (hx + sx) / 2;
  const my = (hy + sy) / 2 + Math.max(16, hypot(hx, hy, sx, sy) * 0.08);
  return `M ${hx} ${hy} Q ${mx} ${my} ${sx} ${sy}`;
}

export function Lanyard() {
  const strapRef = useRef<SVGPathElement>(null);
  const weaveRef = useRef<SVGPathElement>(null);
  const ribbonRef = useRef<SVGPathElement>(null);
  const stitchRef = useRef<SVGPathElement>(null);
  const clipRef = useRef<SVGGElement>(null);
  const hookRef = useRef<SVGGElement>(null);

  useEffect(() => {
    let frame = 0;
    let running = true;
    let points: Pt[] | null = null;
    let restLen = 0;
    let baseTotal = 0;
    let maxTotal = 0;
    let still = 0;
    let lastHook = { x: 0, y: 0 };
    let lastSlot = { x: 0, y: 0 };

    const measure = () => {
      const hero = document.getElementById("hero");
      const slot = document.getElementById("badge-slot");
      if (!hero || !slot || document.hidden || window.innerWidth < 1024) return null;
      const heroRect = hero.getBoundingClientRect();
      if (heroRect.bottom < 0 || heroRect.top > window.innerHeight) return null;
      const slotRect = slot.getBoundingClientRect();
      const drop = document.querySelector<HTMLElement>(".badge-drop");
      const dropRect = drop?.getBoundingClientRect();
      const nav = document.querySelector<HTMLElement>(".nav-root");
      const navRect = nav?.getBoundingClientRect();
      const hookX = dropRect ? dropRect.left + dropRect.width / 2 - heroRect.left : slotRect.left + slotRect.width / 2 - heroRect.left;
      const hookY = Math.max(8, (navRect ? navRect.bottom + 10 : heroRect.top + 8) - heroRect.top);
      const slotX = slotRect.left + slotRect.width / 2 - heroRect.left;
      const slotY = slotRect.top + slotRect.height / 2 - heroRect.top;
      return { hookX, hookY, slotX, slotY };
    };

    const seed = (hookX: number, hookY: number, slotX: number, slotY: number) => {
      const dist = Math.max(1, hypot(hookX, hookY, slotX, slotY));
      baseTotal = dist * SAG;
      maxTotal = Math.max(baseTotal * 1.2, Math.hypot(80, dist + 120) * 1.1);
      restLen = baseTotal / (SEGMENTS - 1);
      const sag = sagDepth(baseTotal, dist);
      points = Array.from({ length: SEGMENTS }, (_, i) => {
        const p = drapePoint(i, SEGMENTS, hookX, hookY, slotX, slotY, sag);
        return { x: p.x, y: p.y, ox: p.x, oy: p.y };
      });
    };

    const constrain = (hookX: number, hookY: number, slotX: number, slotY: number) => {
      if (!points) return;
      const hang = hypot(hookX, hookY, slotX, slotY);
      const desired = hang * 1.16;
      const total = Math.max(baseTotal, Math.min(desired, maxTotal || desired));
      const len = total / (SEGMENTS - 1);
      const maxLen = len * MAX_STRETCH;
      const first = points[0];
      first.x = hookX;
      first.y = hookY;
      first.ox = hookX;
      first.oy = hookY;
      const last = points[SEGMENTS - 1];
      last.x = slotX;
      last.y = slotY;
      last.ox = slotX;
      last.oy = slotY;
      for (let n = 0; n < ITERATIONS; n++) {
        for (let i = 0; i < SEGMENTS - 1; i++) {
          const a = points[i];
          const b = points[i + 1];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d = Math.hypot(dx, dy) || 1;
          const target = d > maxLen ? maxLen : len;
          const shift = (d - target) / d;
          const pinA = i === 0;
          const pinB = i === SEGMENTS - 2;
          if (pinA && pinB) {
            continue;
          } else if (pinA) {
            b.x -= dx * shift;
            b.y -= dy * shift;
          } else if (pinB) {
            a.x += dx * shift;
            a.y += dy * shift;
          } else {
            const half = shift * 0.5;
            a.x += dx * half;
            a.y += dy * half;
            b.x -= dx * half;
            b.y -= dy * half;
          }
        }
        points[0].x = hookX;
        points[0].y = hookY;
        points[SEGMENTS - 1].x = slotX;
        points[SEGMENTS - 1].y = slotY;
      }
    };

    const paint = (d: string, hookX: number, hookY: number, slotX: number, slotY: number) => {
      strapRef.current?.setAttribute("d", d);
      weaveRef.current?.setAttribute("d", d);
      ribbonRef.current?.setAttribute("d", d);
      stitchRef.current?.setAttribute("d", d);
      hookRef.current?.setAttribute("transform", `translate(${hookX}, ${hookY})`);
      clipRef.current?.setAttribute("transform", `translate(${slotX}, ${slotY})`);
    };

    const reduce = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const simulate = (m: { hookX: number; hookY: number; slotX: number; slotY: number }) => {
      if (!points) seed(m.hookX, m.hookY, m.slotX, m.slotY);
      if (!points) return 1;
      const hookMoved = hypot(lastHook.x, lastHook.y, m.hookX, m.hookY);
      const slotMoved = hypot(lastSlot.x, lastSlot.y, m.slotX, m.slotY);
      lastHook = { x: m.hookX, y: m.hookY };
      lastSlot = { x: m.slotX, y: m.slotY };
      const hang = hypot(m.hookX, m.hookY, m.slotX, m.slotY);
      const desired = hang * 1.16;
      const total = Math.max(baseTotal, Math.min(desired, maxTotal || desired));
      const sag = sagDepth(total, hang);
      let kinetic = hookMoved + slotMoved;
      for (let i = 1; i < SEGMENTS - 1; i++) {
        const p = points[i];
        const vx = (p.x - p.ox) * DAMPING;
        const vy = (p.y - p.oy) * DAMPING;
        const target = drapePoint(i, SEGMENTS, m.hookX, m.hookY, m.slotX, m.slotY, sag);
        const follow = slotMoved > 2 ? 0.45 : 0.12;
        p.ox = p.x;
        p.oy = p.y;
        p.x += vx + (target.x - p.x) * follow;
        p.y += vy + GRAVITY + (target.y - p.y) * follow;
        kinetic += Math.abs(p.x - p.ox) + Math.abs(p.y - p.oy);
      }
      constrain(m.hookX, m.hookY, m.slotX, m.slotY);
      paint(catmullRomPath(points), m.hookX, m.hookY, m.slotX, m.slotY);
      return kinetic;
    };

    const draw = () => {
      const m = measure();
      if (!m) return false;
      if (reduce()) {
        points = null;
        paint(staticPath(m.hookX, m.hookY, m.slotX, m.slotY), m.hookX, m.hookY, m.slotX, m.slotY);
        return false;
      }
      const energy = simulate(m);
      if (energy < SLEEP_PX) {
        still += 1;
        return still < SLEEP_FRAMES;
      }
      still = 0;
      return true;
    };

    const tick = () => {
      if (!running) return;
      if (draw()) {
        frame = requestAnimationFrame(tick);
      } else {
        frame = 0;
      }
    };

    const wake = () => {
      still = 0;
      if (!running) return;
      if (!frame) frame = requestAnimationFrame(tick);
    };

    draw();
    wake();

    const hero = document.getElementById("hero");
    const slot = document.getElementById("badge-slot");
    const watcher = new MutationObserver(wake);
    const badge = document.querySelector("[data-badge]");
    if (badge) watcher.observe(badge, { attributes: true, attributeFilter: ["data-dragging", "style"] });
    const resize = new ResizeObserver(wake);
    if (hero) resize.observe(hero);
    if (slot) resize.observe(slot);
    window.addEventListener("resize", wake);
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("carddesk:badge-move", wake);
    document.addEventListener("visibilitychange", wake);
    document.addEventListener("pointerdown", wake);
    document.addEventListener("keydown", wake);

    return () => {
      running = false;
      if (frame) cancelAnimationFrame(frame);
      watcher.disconnect();
      resize.disconnect();
      window.removeEventListener("resize", wake);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("carddesk:badge-move", wake);
      document.removeEventListener("visibilitychange", wake);
      document.removeEventListener("pointerdown", wake);
      document.removeEventListener("keydown", wake);
    };
  }, []);

  return (
    <svg className="lanyard" data-lanyard="" aria-hidden="true">
      <defs>
        <pattern id="lanyard-weave" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(28)">
          <rect width="8" height="8" fill="var(--cobalt)" />
          <path d="M0 8 L8 0" stroke="var(--ink)" strokeWidth="0.7" fill="none" />
          <path d="M-2 4 L4 -2" stroke="var(--ice)" strokeWidth="0.5" fill="none" />
        </pattern>
      </defs>
      <path ref={strapRef} className="lanyard-strap" pathLength={1} />
      <path ref={weaveRef} className="lanyard-weave" pathLength={1} />
      <path ref={ribbonRef} className="lanyard-ribbon" pathLength={1} />
      <path ref={stitchRef} className="lanyard-stitch" pathLength={1} />
      <g ref={hookRef} className="lanyard-hook">
        <rect x="-11" y="-5" width="22" height="7" rx="1.5" className="clip-metal" />
        <rect x="-8" y="-4" width="10" height="2" rx="1" className="clip-shine" />
        <circle cx="0" cy="6" r="4.5" className="clip-ring" />
        <circle cx="0" cy="6" r="2.2" className="clip-metal" />
        <circle cx="-0.6" cy="5.2" r="0.8" className="clip-shine" />
      </g>
      <g ref={clipRef} className="lanyard-clip">
        <circle cx="0" cy="-17" r="5" className="clip-ring" />
        <circle cx="0" cy="-17" r="2.4" className="clip-metal" />
        <circle cx="-0.7" cy="-18" r="0.8" className="clip-shine" />
        <rect x="-9" y="-13" width="18" height="11" rx="2" className="clip-metal" />
        <rect x="-7" y="-12" width="12" height="3" rx="1" className="clip-shine" />
        <path d="M -4.5 -3 L -4.5 3 Q -4.5 6.5 0 7.5 Q 4.5 6.5 4.5 3 L 4.5 -3 Z" className="clip-metal" />
        <circle cx="0" cy="-7" r="1.8" className="clip-rivet" />
        <circle cx="-0.5" cy="-7.6" r="0.7" className="clip-shine" />
        <circle className="lanyard-end" cx="0" cy="0" r="1" fill="none" />
      </g>
    </svg>
  );
}
