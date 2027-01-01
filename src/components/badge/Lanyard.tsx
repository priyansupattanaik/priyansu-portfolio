"use client";

import { useEffect, useRef } from "react";

/*
 * Verlet rope + high-DPI woven cloth ribbon & machined hardware clasp.
 * - Fixed 120 Hz timestep with accumulator; frame time is clamped so a long
 *   frame never injects a huge step.
 * - Desktop (>= 1024px): hook anchors to the bottom of .nav-root aligned with
 *   the badge column. Tablet/Mobile (< 1024px): hook anchors cleanly above
 *   .badge-drop inside .hero-badge-col so it never overlaps the hero copy.
 * - Canvas renders a tangent-aligned woven cobalt ribbon with selvedge bevels,
 *   directional twill ribs, stitched hems, dynamic drop shadow, and a 3D twist
 *   wave on card flip. SVG renders the multi-part machined metal hardware.
 */
const SEGMENTS = 10;
const CURVE_SAMPLES = 48;
const STEP = 1 / 360;
const MAX_FRAME = 1 / 20;
const GRAVITY = 900;
const DAMPING = 0.965;
const ITERATIONS = 16;
const MAX_SLACK = 1.03;
const SLEEP_PX = 0.015;
const SLEEP_STEPS = 144;

type Pt = { x: number; y: number; ox: number; oy: number };
type Anchors = { hookX: number; hookY: number; slotX: number; slotY: number };
type Sample = {
  x: number;
  y: number;
  tx: number;
  ty: number;
  nx: number;
  ny: number;
  t: number;
  halfW: number;
  underside: boolean;
};

function hypot(ax: number, ay: number, bx: number, by: number) {
  return Math.hypot(bx - ax, by - ay);
}

function catmullPoint(p0: Pt, p1: Pt, p2: Pt, p3: Pt, u: number) {
  const u2 = u * u;
  const u3 = u2 * u;
  const x =
    0.5 *
    (2 * p1.x +
      (-p0.x + p2.x) * u +
      (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * u2 +
      (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * u3);
  const y =
    0.5 *
    (2 * p1.y +
      (-p0.y + p2.y) * u +
      (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * u2 +
      (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * u3);
  const dx =
    0.5 *
    ((-p0.x + p2.x) +
      2 * (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * u +
      3 * (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * u2);
  const dy =
    0.5 *
    ((-p0.y + p2.y) +
      2 * (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * u +
      3 * (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * u2);
  return { x, y, dx, dy };
}

function sampleRibbon(
  pts: Pt[] | null,
  a: Anchors,
  baseHalfW: number,
  twistWave: number,
): Sample[] {
  const samples: Sample[] = [];
  const nPts = pts?.length ?? 0;

  for (let i = 0; i < CURVE_SAMPLES; i++) {
    const t = i / (CURVE_SAMPLES - 1);
    let x: number;
    let y: number;
    let dx: number;
    let dy: number;

    if (pts && nPts >= 2) {
      const segF = t * (nPts - 1);
      const seg = Math.min(nPts - 2, Math.floor(segF));
      const u = segF - seg;
      const p0 = pts[seg - 1] ?? pts[seg];
      const p1 = pts[seg];
      const p2 = pts[seg + 1];
      const p3 = pts[seg + 2] ?? p2;
      const res = catmullPoint(p0, p1, p2, p3, u);
      x = res.x;
      y = res.y;
      dx = res.dx;
      dy = res.dy;
    } else {
      x = a.hookX + (a.slotX - a.hookX) * t;
      y = a.hookY + (a.slotY - a.hookY) * t;
      dx = a.slotX - a.hookX;
      dy = a.slotY - a.hookY;
    }

    const len = Math.hypot(dx, dy) || 1;
    const tx = dx / len;
    const ty = dy / len;
    const nx = -ty;
    const ny = tx;

    // Physical 3D twist wave along the lower half of the ribbon during card flip.
    let halfW = baseHalfW;
    let underside = false;
    if (Math.abs(twistWave) > 0.005 && t > 0.32) {
      const localT = (t - 0.32) / 0.68;
      const angle = twistWave * Math.sin(localT * Math.PI * 0.85) * Math.PI;
      const c = Math.cos(angle);
      halfW = Math.max(1.4, baseHalfW * Math.abs(c));
      underside = c < 0;
    }

    samples.push({ x, y, tx, ty, nx, ny, t, halfW, underside });
  }

  return samples;
}

export function Lanyard() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const clipRef = useRef<SVGGElement>(null);
  const hookRef = useRef<SVGGElement>(null);

  useEffect(() => {
    const hero = document.getElementById("hero");
    const slot = document.getElementById("badge-slot");
    const drop = document.querySelector<HTMLElement>(".badge-drop");
    const badgeCol = document.querySelector<HTMLElement>(".hero-badge-col");
    const nav = document.querySelector<HTMLElement>(".nav-root");
    const canvas = canvasRef.current;
    if (!hero || !slot || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceQ = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let running = true;
    let heroInView = true;
    let points: Pt[] | null = null;
    let hook: { x: number; y: number } | null = null;
    let restTotal = 0;
    let lastTime = 0;
    let acc = 0;
    let quiet = 0;
    let lastAnchors: Anchors | null = null;
    let swivelTwist = 0;
    let twistWave = 0;
    let flipDir = 1;
    let canvasW = 0;
    let canvasH = 0;
    let dpr = 1;

    const active = () =>
      !document.hidden &&
      heroInView &&
      document.documentElement.dataset.hwBadge !== "active";

    const syncCanvasSize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvasW = hero.offsetWidth;
      canvasH = hero.offsetHeight;
      canvas.width = Math.max(1, Math.round(canvasW * dpr));
      canvas.height = Math.max(1, Math.round(canvasH * dpr));
      canvas.style.width = `${canvasW}px`;
      canvas.style.height = `${canvasH}px`;
    };

    const slotCenter = () => {
      const h = hero.getBoundingClientRect();
      const r = slot.getBoundingClientRect();
      return {
        x: r.left + r.width / 2 - h.left,
        y: r.top + r.height / 2 - h.top,
        heroTop: h.top,
        heroLeft: h.left,
      };
    };

    // Hook position from layout values only (no transforms), in hero coordinates.
    const layout = () => {
      syncCanvasSize();
      const c = slotCenter();
      const isDesktop = window.innerWidth >= 1024;
      let hookX = c.x;
      if (drop) {
        const d = drop.getBoundingClientRect();
        hookX = d.left + d.width / 2 - c.heroLeft;
      }

      if (isDesktop) {
        // Anchor above the top edge of #hero so the woven strap exits the viewport cleanly
        // behind the floating Nav instead of ending in mid-air with a top grommet.
        hook = { x: hookX, y: -16 };
        containerRef.current?.style.removeProperty("--lanyard-reveal");
      } else {
        // Mobile & Tablet: anchor at y = 0 and reveal the strap from behind the hero copy
        // so it feeds into .badge-drop without overlapping text or showing a floating hook.
        const colTop = badgeCol ? badgeCol.getBoundingClientRect().top - c.heroTop : c.y - 68;
        const dropTop = drop ? drop.getBoundingClientRect().top - c.heroTop - 48 : c.y - 64;
        hook = { x: hookX, y: 0 };
        containerRef.current?.style.setProperty(
          "--lanyard-reveal",
          `${Math.max(0, Math.min(colTop, dropTop)).toFixed(1)}px`,
        );
      }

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

    const paintRibbon = (a: Anchors, samples: Sample[]) => {
      const isDark = document.documentElement.dataset.theme === "dark";

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, canvasW, canvasH);

      // Trim ribbon slightly at hook & ferrule so it seats cleanly inside the metal hardware
      const startIdx = 1;
      const endIdx = samples.length - 2;
      if (endIdx <= startIdx) {
        ctx.restore();
        return;
      }

      // 1. Dynamic physical drop shadow scaling with badge displacement
      const disp = Math.hypot(a.slotX - a.hookX, Math.max(0, a.slotY - a.hookY - restTotal));
      const shadowDx = 4 + (a.slotX - a.hookX) * 0.06 + disp * 0.03;
      const shadowDy = 6 + disp * 0.04;
      const shadowBlur = Math.min(16, 5 + disp * 0.07);

      ctx.save();
      ctx.beginPath();
      for (let i = startIdx; i <= endIdx; i++) {
        const s = samples[i];
        const px = s.x + s.nx * s.halfW + shadowDx;
        const py = s.y + s.ny * s.halfW + shadowDy;
        if (i === startIdx) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      for (let i = endIdx; i >= startIdx; i--) {
        const s = samples[i];
        const px = s.x - s.nx * s.halfW + shadowDx;
        const py = s.y - s.ny * s.halfW + shadowDy;
        ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.shadowColor = isDark ? "rgba(6, 12, 28, 0.62)" : "rgba(18, 32, 72, 0.24)";
      ctx.shadowBlur = shadowBlur;
      ctx.fillStyle = isDark ? "rgba(6, 12, 28, 0.35)" : "rgba(18, 32, 72, 0.14)";
      ctx.fill();
      ctx.restore();

      // 2. Tangent-aligned woven cloth cross-section shading
      for (let i = startIdx; i < endIdx; i++) {
        const s0 = samples[i];
        const s1 = samples[i + 1];
        const mx = (s0.x + s1.x) * 0.5;
        const my = (s0.y + s1.y) * 0.5;
        const mnx = (s0.nx + s1.nx) * 0.5;
        const mny = (s0.ny + s1.ny) * 0.5;
        const mw = (s0.halfW + s1.halfW) * 0.5;

        const grad = ctx.createLinearGradient(
          mx - mnx * mw,
          my - mny * mw,
          mx + mnx * mw,
          my + mny * mw,
        );
        if (s0.underside) {
          grad.addColorStop(0, "#0d174d");
          grad.addColorStop(0.25, "#192d8f");
          grad.addColorStop(0.5, "#233bb5");
          grad.addColorStop(0.75, "#192d8f");
          grad.addColorStop(1, "#0d174d");
        } else {
          grad.addColorStop(0, "#13226e");
          grad.addColorStop(0.12, "#1e35a8");
          grad.addColorStop(0.34, "#4762ff");
          grad.addColorStop(0.62, "#2f4bff");
          grad.addColorStop(0.88, "#1d339e");
          grad.addColorStop(1, "#13226e");
        }

        // Extend slightly along tangent to eliminate subpixel seams between quads
        const padX = s1.tx * 0.6;
        const padY = s1.ty * 0.6;
        ctx.beginPath();
        ctx.moveTo(s0.x - s0.nx * s0.halfW, s0.y - s0.ny * s0.halfW);
        ctx.lineTo(s0.x + s0.nx * s0.halfW, s0.y + s0.ny * s0.halfW);
        ctx.lineTo(s1.x + s1.nx * s1.halfW + padX, s1.y + s1.ny * s1.halfW + padY);
        ctx.lineTo(s1.x - s1.nx * s1.halfW + padX, s1.y - s1.ny * s1.halfW + padY);
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();
      }

      // 3. Directional twill/herringbone weave micro-ribs oriented to each tangent
      let arcAcc = 0;
      let ribStep = 0;
      ctx.lineCap = "butt";
      for (let i = startIdx; i < endIdx; i++) {
        const s0 = samples[i];
        const s1 = samples[i + 1];
        const segLen = Math.hypot(s1.x - s0.x, s1.y - s0.y);
        arcAcc += segLen;
        while (arcAcc >= 4.2) {
          arcAcc -= 4.2;
          ribStep++;
          const u = 1 - arcAcc / Math.max(0.01, segLen);
          const cx = s0.x + (s1.x - s0.x) * u;
          const cy = s0.y + (s1.y - s0.y) * u;
          const w = (s0.halfW + (s1.halfW - s0.halfW) * u) * 0.82;
          if (w < 2.2) continue;

          // Herringbone chevron rib across the cloth width
          ctx.beginPath();
          ctx.moveTo(cx - s0.nx * w - s0.tx * 1.4, cy - s0.ny * w - s0.ty * 1.4);
          ctx.lineTo(cx + s0.tx * 1.4, cy + s0.ty * 1.4);
          ctx.lineTo(cx + s0.nx * w - s0.tx * 1.4, cy + s0.ny * w - s0.ty * 1.4);
          ctx.strokeStyle = ribStep % 2 === 0 ? "rgba(255, 255, 255, 0.09)" : "rgba(6, 12, 28, 0.16)";
          ctx.lineWidth = 1.05;
          ctx.stroke();
        }
      }

      // 4. Crisp micro-dashed stitched hem lines inset 2.5px from both edges
      ctx.save();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.28)";
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      for (const side of [-1, 1] as const) {
        ctx.beginPath();
        let started = false;
        for (let i = startIdx; i <= endIdx; i++) {
          const s = samples[i];
          const inset = Math.max(0, s.halfW - 2.5);
          if (inset < 1) continue;
          const hx = s.x + side * s.nx * inset;
          const hy = s.y + side * s.ny * inset;
          if (!started) {
            ctx.moveTo(hx, hy);
            started = true;
          } else {
            ctx.lineTo(hx, hy);
          }
        }
        if (started) ctx.stroke();
      }
      ctx.restore();

      ctx.restore();
    };

    const paint = (a: Anchors, pts: Pt[] | null) => {
      const n = pts?.length ?? 0;
      const pPrev = n >= 2 ? pts![n - 2] : { x: a.hookX, y: a.hookY };
      const pEnd = n >= 2 ? pts![n - 1] : { x: a.slotX, y: a.slotY };
      const baseHalfW = window.innerWidth >= 1024 ? 11 : 9;
      const samples = sampleRibbon(pts, a, baseHalfW, twistWave);
      const s0 = samples[0];
      const s1 = samples[1];

      // Top keeper/anchor hardware follows the sampled spline itself (position + tangent).
      const hookDeg = Math.max(-35, Math.min(35, (Math.atan2(s1.y - s0.y, s1.x - s0.x) * 180) / Math.PI - 90));
      const clipDeg = Math.max(
        -45,
        Math.min(45, (Math.atan2(pEnd.y - pPrev.y, pEnd.x - pPrev.x) * 180) / Math.PI - 90 + swivelTwist),
      );

      paintRibbon(a, samples);

      hookRef.current?.setAttribute(
        "transform",
        `translate(${s0.x.toFixed(2)}, ${s0.y.toFixed(2)}) rotate(${hookDeg.toFixed(2)})`,
      );
      clipRef.current?.setAttribute(
        "transform",
        `translate(${a.slotX.toFixed(2)}, ${a.slotY.toFixed(2)}) rotate(${clipDeg.toFixed(2)})`,
      );

      // Nav keeper bracket tracks where the strap actually crosses the nav bar.
      const keeper = document.querySelector<HTMLElement>("[data-lanyard-hook]");
      if (keeper) {
        const heroBox = hero.getBoundingClientRect();
        const keeperBox = keeper.getBoundingClientRect();
        const keeperY = keeperBox.top + keeperBox.height / 2 - heroBox.top;
        let sx = s0.x;
        if (keeperY <= samples[0].y) {
          sx = samples[0].x;
        } else if (keeperY >= samples[samples.length - 1].y) {
          sx = samples[samples.length - 1].x;
        } else {
          for (let i = 0; i < samples.length - 1; i++) {
            const p = samples[i];
            const q = samples[i + 1];
            if (keeperY >= p.y && keeperY <= q.y) {
              const f = q.y === p.y ? 0 : (keeperY - p.y) / (q.y - p.y);
              sx = p.x + (q.x - p.x) * f;
              break;
            }
            if (keeperY >= q.y && keeperY <= p.y) {
              const f = p.y === q.y ? 0 : (keeperY - p.y) / (q.y - p.y);
              sx = p.x + (q.x - p.x) * f;
              break;
            }
            sx = q.x;
          }
        }
        keeper.style.setProperty("--lanyard-clip-shift", `${(sx - a.hookX).toFixed(2)}px`);
      }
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
      moved = Math.max(
        moved,
        hypot(prev.slotX, prev.slotY, a.slotX, a.slotY),
        hypot(prev.hookX, prev.hookY, a.hookX, a.hookY),
      );
      return moved;
    };

    // Observable mode for CSS/tests/agents: inactive | offscreen | static | running | asleep.
    let mode = "";
    const mark = (next: string) => {
      if (next === mode) return;
      mode = next;
      if (containerRef.current) containerRef.current.dataset.state = next;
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
        swivelTwist = 0;
        twistWave = 0;
        asleep = true;
        paint(a, null);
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

      if (Math.abs(swivelTwist) > 0.05) {
        swivelTwist *= Math.pow(0.88, Math.max(1, steps));
        moved = Math.max(moved, Math.abs(swivelTwist));
      } else {
        swivelTwist = 0;
      }

      if (Math.abs(twistWave) > 0.005) {
        twistWave *= Math.pow(0.955, Math.max(1, steps));
        moved = Math.max(moved, Math.abs(twistWave) * 10);
      } else {
        twistWave = 0;
      }

      paint(a, pts);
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

    const syncNow = () => {
      if (!running) return;
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      quiet = 0;
      tick(performance.now());
    };

    const relayout = () => {
      layout();
      syncNow();
    };

    const onFlip = () => {
      if (reduceQ.matches || !active()) return;
      flipDir *= -1;
      swivelTwist = flipDir * 16;
      twistWave = flipDir * 1.15;
      if (points && points.length >= 4) {
        const n = points.length;
        points[n - 3].ox -= flipDir * 5;
        points[n - 2].ox -= flipDir * 7.5;
      }
      wake();
    };

    const onVisibility = () => {
      if (document.hidden) {
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        asleep = true;
        mark("inactive");
        return;
      }
      if (heroInView) wake();
    };

    const heroIo =
      typeof IntersectionObserver === "function"
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              if (!entry) return;
              heroInView = entry.isIntersecting;
              if (!heroInView) {
                if (frame) cancelAnimationFrame(frame);
                frame = 0;
                asleep = true;
                mark("offscreen");
              } else if (!document.hidden) {
                wake();
              }
            },
            { rootMargin: "120px 0px" },
          )
        : null;
    heroIo?.observe(hero);

    const themeWatcher = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.attributeName === "data-hw-badge") {
          if (document.documentElement.dataset.hwBadge === "active") {
            if (frame) cancelAnimationFrame(frame);
            frame = 0;
            asleep = true;
            mark("inactive");
          } else if (active()) {
            wake();
          }
        } else if (lastAnchors) {
          paint(lastAnchors, points);
        }
      }
    });
    themeWatcher.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme", "data-hw-badge"],
    });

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
    window.addEventListener("carddesk:badge-flip", onFlip);
    document.addEventListener("visibilitychange", onVisibility);
    reduceQ.addEventListener("change", relayout);

    return () => {
      running = false;
      if (frame) cancelAnimationFrame(frame);
      heroIo?.disconnect();
      themeWatcher.disconnect();
      watcher.disconnect();
      resize.disconnect();
      window.removeEventListener("resize", relayout);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("carddesk:badge-move", syncNow);
      window.removeEventListener("carddesk:badge-flip", onFlip);
      document.removeEventListener("visibilitychange", onVisibility);
      reduceQ.removeEventListener("change", relayout);
    };
  }, []);

  return (
    <div ref={containerRef} className="lanyard" data-lanyard="" aria-hidden="true">
      <canvas ref={canvasRef} className="lanyard-canvas" />
      <svg ref={svgRef} className="lanyard-hw">
        <defs>
          <linearGradient id="lanyard-metal" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="var(--clip-metal-dark-1)" />
            <stop offset="22%" stopColor="var(--clip-metal-1)" />
            <stop offset="50%" stopColor="var(--clip-metal-3)" />
            <stop offset="78%" stopColor="var(--clip-metal-2)" />
            <stop offset="100%" stopColor="var(--clip-metal-dark-2)" />
          </linearGradient>
          <linearGradient id="lanyard-metal-dark" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--clip-metal-dark-1)" />
            <stop offset="100%" stopColor="var(--clip-metal-dark-2)" />
          </linearGradient>
          <linearGradient id="lanyard-ring-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--clip-metal-1)" />
            <stop offset="55%" stopColor="var(--clip-metal-2)" />
            <stop offset="100%" stopColor="var(--clip-metal-dark-2)" />
          </linearGradient>
        </defs>

        {/* Top Anchor Plate + Split Ring */}
        <g ref={hookRef} className="lanyard-hook">
          <rect x="-13" y="-7" width="26" height="9" rx="2.5" className="clip-metal" />
          <rect x="-10" y="-5.2" width="14" height="2" rx="1" className="clip-shine" />
          <circle cx="-8.5" cy="-2.5" r="1.1" className="clip-rivet" />
          <circle cx="8.5" cy="-2.5" r="1.1" className="clip-rivet" />
          <circle cx="0" cy="6" r="5.4" className="clip-ring" />
          <circle cx="0" cy="6" r="2.6" className="clip-metal-dark" />
          <circle cx="-1" cy="4.8" r="0.9" className="clip-shine" />
        </g>

        {/* Bottom Machined Clasp Assembly: Crimped Ferrule -> Swivel Barrel -> Split D-Ring -> Lobster Jaw */}
        <g ref={clipRef} className="lanyard-clip">
          {/* Contact shadow directly over the punched card slot */}
          <ellipse cx="0" cy="2.5" rx="6.5" ry="2.2" fill="rgba(6, 12, 28, 0.28)" />

          {/* 1. Crimped metal strap ferrule (20x10) with vertical crimp grooves */}
          <rect x="-10" y="-33" width="20" height="10" rx="2" className="clip-metal" />
          <rect x="-8" y="-31.5" width="16" height="2" rx="0.8" className="clip-shine" />
          <line x1="-6" y1="-32" x2="-6" y2="-24" className="clip-groove" />
          <line x1="-2" y1="-32" x2="-2" y2="-24" className="clip-groove" />
          <line x1="2" y1="-32" x2="2" y2="-24" className="clip-groove" />
          <line x1="6" y1="-32" x2="6" y2="-24" className="clip-groove" />

          {/* 2. Swivel barrel + oval split D-ring */}
          <rect x="-4.5" y="-23.5" width="9" height="4.5" rx="1.5" className="clip-metal-dark" />
          <rect x="-3" y="-22.8" width="4" height="1.2" rx="0.6" className="clip-shine" />
          <ellipse cx="0" cy="-14.5" rx="5.5" ry="4.5" className="clip-ring" />
          <ellipse cx="0" cy="-14.5" rx="3" ry="2.1" className="clip-metal-dark" />
          <circle cx="-1.5" cy="-16.5" r="0.9" className="clip-shine" />

          {/* 3. Curved spring-loaded lobster clasp jaw + thumb tab */}
          <path
            d="M -3.5 -10.5 L 3.5 -10.5 L 4.5 -5.5 C 5.8 -2 5.4 4.5 0 6.5 C -5.4 4.5 -5.8 -2 -4.5 -5.5 Z"
            className="clip-metal-dark"
          />
          <path
            d="M -2.2 -9.5 L 2.2 -9.5 L 3 -5 C 4 -2 3.8 2.8 0 4.4 C -3.8 2.8 -4 -2 -3 -5 Z"
            className="clip-metal"
          />
          {/* Thumb-tab lever on right side */}
          <rect x="3.5" y="-7.5" width="3.2" height="3.2" rx="1" className="clip-metal" />
          {/* Inner jaw cutout */}
          <ellipse cx="0" cy="-0.5" rx="1.8" ry="2.6" fill="var(--cobalt)" opacity="0.88" />
          <circle cx="0" cy="-7" r="1.4" className="clip-rivet" />
          <circle cx="-0.6" cy="-7.6" r="0.6" className="clip-shine" />
          <circle className="lanyard-end" cx="0" cy="0" r="1" fill="none" />
        </g>
      </svg>
    </div>
  );
}
