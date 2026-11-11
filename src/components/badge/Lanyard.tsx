"use client";

import { useEffect, useRef } from "react";

/*
 * Verlet rope, hero-local coordinates.
 * - Fixed 120 Hz timestep with an accumulator; frame time is clamped so a long
 *   frame (tab switch, GC pause) never injects a huge step.
 * - Hook is anchored to the hero (layout position of the nav, transform-free),
 *   so scrolling or the nav hide/show transform can't yank it.
 * - Rope length tracks the hook-to-clip distance (taut lanyard holding a badge,
 *   capped slack) so slack can't fold back past the clip.
 * - Path is written straight to the DOM only when it changes; the loop sleeps
 *   once the rope is at rest and wakes on badge, scroll or layout events.
 */
const SEGMENTS = 10;
const STEP = 1 / 120;
const MAX_FRAME = 1 / 20;
const GRAVITY = 900;
const DAMPING = 0.965;
const ITERATIONS = 16;
const MAX_SLACK = 1.03;
const SLEEP_PX = 0.015;
const SLEEP_STEPS = 48;

type Pt = { x: number; y: number; ox: number; oy: number };
type Anchors = { hookX: number; hookY: number; slotX: number; slotY: number };

function hypot(ax: number, ay: number, bx: number, by: number) {
  return Math.hypot(bx - ax, by - ay);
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

function staticPath(a: Anchors) {
  return `M ${a.hookX.toFixed(2)} ${a.hookY.toFixed(2)} L ${a.slotX.toFixed(2)} ${a.slotY.toFixed(2)}`;
}

export function Lanyard() {
  const strapRef = useRef<SVGPathElement>(null);
  const weaveRef = useRef<SVGPathElement>(null);
  const ribbonRef = useRef<SVGPathElement>(null);
  const stitchRef = useRef<SVGPathElement>(null);
  const clipRef = useRef<SVGGElement>(null);
  const hookRef = useRef<SVGGElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const hero = document.getElementById("hero");
    const slot = document.getElementById("badge-slot");
    const drop = document.querySelector<HTMLElement>(".badge-drop");
    const nav = document.querySelector<HTMLElement>(".nav-root");
    if (!hero || !slot) return;

    const reduceQ = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let running = true;
    let points: Pt[] | null = null;
    let hook: { x: number; y: number } | null = null;
    let restTotal = 0;
    let lastTime = 0;
    let acc = 0;
    let quiet = 0;
    let lastD = "";
    let lastAnchors: Anchors | null = null;

    const active = () => !document.hidden && window.innerWidth >= 1024;

    const slotCenter = () => {
      const h = hero.getBoundingClientRect();
      const r = slot.getBoundingClientRect();
      return { x: r.left + r.width / 2 - h.left, y: r.top + r.height / 2 - h.top, heroTop: h.top, heroLeft: h.left };
    };

    // Hook position from layout values only (no transforms), in hero coordinates.
    const layout = () => {
      const c = slotCenter();
      let hookX = c.x;
      if (drop) {
        const d = drop.getBoundingClientRect();
        hookX = d.left + d.width / 2 - c.heroLeft;
      }
      let navBottomDoc = 8;
      if (nav) {
        const cs = getComputedStyle(nav);
        const top = Number.parseFloat(cs.top);
        navBottomDoc = cs.position === "fixed" || cs.position === "sticky"
          ? (Number.isFinite(top) ? top : 0) + nav.offsetHeight + 10
          : nav.getBoundingClientRect().bottom + window.scrollY + 10;
      }
      const heroDocTop = c.heroTop + window.scrollY;
      hook = { x: hookX, y: Math.max(8, navBottomDoc - heroDocTop) };
      const dragging = document.querySelector("[data-badge]")?.hasAttribute("data-dragging");
      if (!dragging || !restTotal) restTotal = Math.max(1, hypot(hook.x, hook.y, c.x, c.y));
      points = null;
    };

    const anchors = (): Anchors | null => {
      if (!hook) layout();
      if (!hook) return null;
      const c = slotCenter();
      if (c.heroTop > window.innerHeight || c.heroTop + hero.offsetHeight < 0) return null;
      return { hookX: hook.x, hookY: hook.y, slotX: c.x, slotY: c.y };
    };

    const seed = (a: Anchors) => {
      points = Array.from({ length: SEGMENTS }, (_, i) => {
        const t = i / (SEGMENTS - 1);
        const x = a.hookX + (a.slotX - a.hookX) * t;
        const y = a.hookY + (a.slotY - a.hookY) * t;
        return { x, y, ox: x, oy: y };
      });
    };

    const paint = (d: string, a: Anchors) => {
      if (d === lastD) return;
      lastD = d;
      strapRef.current?.setAttribute("d", d);
      weaveRef.current?.setAttribute("d", d);
      ribbonRef.current?.setAttribute("d", d);
      stitchRef.current?.setAttribute("d", d);
      hookRef.current?.setAttribute("transform", `translate(${a.hookX.toFixed(2)}, ${a.hookY.toFixed(2)})`);
      clipRef.current?.setAttribute("transform", `translate(${a.slotX.toFixed(2)}, ${a.slotY.toFixed(2)})`);
    };

    // One fixed step. Returns the largest interior displacement in px.
    const step = (a: Anchors, prev: Anchors) => {
      const pts = points!;
      const n = SEGMENTS;
      let moved = 0;
      for (let i = 1; i < n - 1; i++) {
        const p = pts[i];
        const vx = (p.x - p.ox) * DAMPING;
        const vy = (p.y - p.oy) * DAMPING;
        p.ox = p.x;
        p.oy = p.y;
        p.x += vx;
        p.y += vy + GRAVITY * STEP * STEP;
      }
      const dist = hypot(a.hookX, a.hookY, a.slotX, a.slotY);
      const total = Math.max(dist, Math.min(restTotal, dist * MAX_SLACK));
      const len = total / (n - 1);
      for (let k = 0; k < ITERATIONS; k++) {
        pts[0].x = a.hookX;
        pts[0].y = a.hookY;
        pts[n - 1].x = a.slotX;
        pts[n - 1].y = a.slotY;
        for (let i = 0; i < n - 1; i++) {
          const p = pts[i];
          const q = pts[i + 1];
          const dx = q.x - p.x;
          const dy = q.y - p.y;
          const d = Math.hypot(dx, dy);
          if (d < 1e-6) continue;
          const diff = (d - len) / d;
          const wp = i === 0 ? 0 : i + 1 === n - 1 ? 1 : 0.5;
          const wq = i + 1 === n - 1 ? 0 : i === 0 ? 1 : 0.5;
          p.x += dx * diff * wp;
          p.y += dy * diff * wp;
          q.x -= dx * diff * wq;
          q.y -= dy * diff * wq;
        }
      }
      pts[0].x = pts[0].ox = a.hookX;
      pts[0].y = pts[0].oy = a.hookY;
      pts[n - 1].x = pts[n - 1].ox = a.slotX;
      pts[n - 1].y = pts[n - 1].oy = a.slotY;
      for (let i = 1; i < n - 1; i++) {
        const p = pts[i];
        if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) {
          seed(a);
          return 0;
        }
        moved = Math.max(moved, Math.abs(p.x - p.ox), Math.abs(p.y - p.oy));
      }
      moved = Math.max(moved, hypot(prev.slotX, prev.slotY, a.slotX, a.slotY), hypot(prev.hookX, prev.hookY, a.hookX, a.hookY));
      return moved;
    };

    // Observable mode for CSS/tests/agents: inactive | offscreen | static | running | asleep.
    let mode = "";
    const mark = (next: string) => {
      if (next === mode) return;
      mode = next;
      if (svgRef.current) svgRef.current.dataset.state = next;
    };

    let asleep = true;
    const tick = (now: number) => {
      frame = 0;
      if (asleep) {
        asleep = false;
        lastTime = now;
        acc = 0;
      }
      if (!running || !active()) {
        asleep = true;
        mark("inactive");
        return;
      }
      const a = anchors();
      if (!a) {
        asleep = true;
        mark("offscreen");
        return;
      }
      if (reduceQ.matches) {
        points = null;
        asleep = true;
        paint(staticPath(a), a);
        mark("static");
        return;
      }
      if (!points) {
        seed(a);
        lastAnchors = a;
        lastTime = now;
        acc = 0;
      }
      const frameDt = Math.min(MAX_FRAME, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;
      acc += frameDt;
      const prev = lastAnchors ?? a;
      const total = Math.floor(acc / STEP);
      let moved = 0;
      let before = prev;
      for (let s = 1; s <= total; s++) {
        const t = s / total;
        const sub: Anchors = {
          hookX: a.hookX,
          hookY: a.hookY,
          slotX: prev.slotX + (a.slotX - prev.slotX) * t,
          slotY: prev.slotY + (a.slotY - prev.slotY) * t,
        };
        moved = Math.max(moved, step(sub, before));
        before = sub;
      }
      acc -= total * STEP;
      const steps = total;
      lastAnchors = a;
      const pts = points!;
      pts[0].x = a.hookX;
      pts[0].y = a.hookY;
      pts[SEGMENTS - 1].x = a.slotX;
      pts[SEGMENTS - 1].y = a.slotY;
      paint(catmullRomPath(pts), a);
      if (steps > 0) quiet = moved < SLEEP_PX ? quiet + steps : 0;
      if (quiet < SLEEP_STEPS) {
        frame = requestAnimationFrame(tick);
        mark("running");
      } else {
        asleep = true;
        mark("asleep");
      }
    };

    const wake = () => {
      quiet = 0;
      if (!running || frame) return;
      frame = requestAnimationFrame(tick);
    };

    // The badge spring and the scroll parallax move the clip from their own rAF
    // callbacks. Re-solve synchronously right after they write, so the clip is
    // painted in the same frame as the badge instead of one frame behind.
    const syncNow = () => {
      if (!running) return;
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      quiet = 0;
      tick(performance.now());
    };

    const relayout = () => {
      layout();
      lastD = "";
      syncNow();
    };

    const onVisibility = () => {
      if (document.hidden) {
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        asleep = true;
        mark("inactive");
        return;
      }
      wake();
    };

    layout();
    syncNow();

    const watcher = new MutationObserver(syncNow);
    const badge = document.querySelector("[data-badge]");
    if (badge) watcher.observe(badge, { attributes: true, attributeFilter: ["data-dragging", "style"] });
    const parallax = document.querySelector("[data-parallax]");
    if (parallax) watcher.observe(parallax, { attributes: true, attributeFilter: ["style"] });
    const resize = new ResizeObserver(relayout);
    resize.observe(hero);
    resize.observe(slot);
    if (nav) resize.observe(nav);
    window.addEventListener("resize", relayout);
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("carddesk:badge-move", syncNow);
    document.addEventListener("visibilitychange", onVisibility);
    reduceQ.addEventListener("change", relayout);

    return () => {
      running = false;
      if (frame) cancelAnimationFrame(frame);
      watcher.disconnect();
      resize.disconnect();
      window.removeEventListener("resize", relayout);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("carddesk:badge-move", syncNow);
      document.removeEventListener("visibilitychange", onVisibility);
      reduceQ.removeEventListener("change", relayout);
    };
  }, []);

  return (
    <svg ref={svgRef} className="lanyard" data-lanyard="" aria-hidden="true">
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
      <path ref={stitchRef} className="lanyard-stitch" />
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
