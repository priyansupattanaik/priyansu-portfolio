"use client";

import { useEffect, useRef } from "react";
import { drawOccasionAccent, drawSeasonAccent } from "@/lib/atmosphere-art";
import type { AtmosphereState, OccasionId, Season } from "@/lib/atmosphere";
import type { SolarPhase } from "@/lib/solar";

type Props = {
  state: AtmosphereState | null;
  phase: SolarPhase;
  season: Season;
  occasion: OccasionId | null;
  paused: boolean;
};

function seeded(index: number, salt: number): number {
  const x = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function SiteAmbient({ state, phase, season, occasion, paused }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const opacityRef = useRef(0);
  const pastHeroRef = useRef(false);
  const wakeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    let frame = 0;
    const apply = () => {
      frame = 0;
      const hero = document.getElementById("hero");
      const wrapper = wrapperRef.current;
      let opacity = 0.24;
      let pastHero = true;
      if (hero) {
        const bottom = hero.getBoundingClientRect().bottom;
        const view = window.innerHeight;
        const start = view * 0.86;
        const span = Math.max(view * 0.36, 220);
        const t = Math.min(1, Math.max(0, (start - bottom) / span));
        opacity = t <= 0 ? 0 : 0.22 + t * 0.02;
        pastHero = bottom <= 0;
      }
      opacityRef.current = opacity;
      pastHeroRef.current = pastHero;
      if (wrapper) wrapper.style.opacity = opacity.toFixed(3);
      if (opacity > 0.01 && pastHero) wakeRef.current?.();
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(apply);
    };
    apply();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || paused) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const parent = canvas.parentElement;
    if (!parent) return;

    let width = 1;
    let height = 1;
    const drops = Array.from({ length: 42 }, (_, i) => ({
      x: seeded(i, 2),
      y: seeded(i, 3),
      len: 18 + seeded(i, 4) * 22,
      speed: 0.55 + seeded(i, 5) * 0.4,
      alpha: 0.35 + seeded(i, 6) * 0.4,
    }));
    const flakes = Array.from({ length: 36 }, (_, i) => ({
      x: seeded(i, 8),
      y: seeded(i, 9),
      r: 1.1 + seeded(i, 10) * 1.8,
      speed: 0.12 + seeded(i, 11) * 0.18,
      phase: seeded(i, 12) * Math.PI * 2,
      alpha: 0.35 + seeded(i, 13) * 0.4,
    }));
    const stars = Array.from({ length: 48 }, (_, i) => ({
      x: seeded(i, 15),
      y: seeded(i, 16) * 0.72,
      r: seeded(i, 17) > 0.86 ? 1.6 : 0.8,
      phase: seeded(i, 18) * Math.PI * 2,
      alpha: 0.35 + seeded(i, 19) * 0.5,
    }));

    const resize = () => {
      const rect = parent.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(parent);

    let raf = 0;
    let alive = true;
    let last = performance.now();
    const tick = (now: number) => {
      if (!alive) return;
      const opacity = opacityRef.current;
      const show = opacity > 0.01 && pastHeroRef.current;
      if (!show) {
        ctx.clearRect(0, 0, width, height);
        raf = 0;
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, width, height);
      if (opacity > 0.02) {
        const night =
          state === "night" || phase === "night" || phase === "twilight" || phase === "dusk";
        if (state === "rain") {
          ctx.strokeStyle = "rgba(168, 196, 232, 0.85)";
          ctx.lineWidth = 1.15;
          ctx.lineCap = "round";
          for (const drop of drops) {
            drop.y += drop.speed * dt * 1.4;
            if (drop.y > 1.08) drop.y = -0.08;
            const x = drop.x * width;
            const y = drop.y * height;
            ctx.globalAlpha = drop.alpha;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x - 6, y + drop.len);
            ctx.stroke();
          }
          ctx.globalAlpha = 1;
        } else if (state === "snow" || season === "winter" || occasion === "christmas") {
          for (const flake of flakes) {
            flake.y += flake.speed * dt;
            flake.phase += dt;
            if (flake.y > 1.05) flake.y = -0.05;
            ctx.globalAlpha = flake.alpha;
            ctx.fillStyle = "rgba(236, 244, 255, 0.95)";
            ctx.beginPath();
            ctx.arc(
              flake.x * width + Math.sin(flake.phase) * 10,
              flake.y * height,
              flake.r,
              0,
              Math.PI * 2,
            );
            ctx.fill();
          }
          ctx.globalAlpha = 1;
        } else if (night) {
          const t = now / 1000;
          for (const star of stars) {
            const twinkle = 0.55 + Math.sin(t * 1.4 + star.phase) * 0.45;
            ctx.globalAlpha = star.alpha * twinkle;
            ctx.fillStyle = "rgba(214, 228, 255, 0.95)";
            ctx.beginPath();
            ctx.arc(star.x * width, star.y * height, star.r, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
        }
        if (state !== "rain" && state !== "snow") drawSeasonAccent(ctx, width, height, now / 1000, season);
        drawOccasionAccent(ctx, width, height, now / 1000, occasion);
      }
      raf = window.requestAnimationFrame(tick);
    };
    const wake = () => {
      if (!alive || raf) return;
      if (opacityRef.current > 0.01 && pastHeroRef.current) {
        last = performance.now();
        raf = window.requestAnimationFrame(tick);
      }
    };
    wakeRef.current = wake;
    wake();
    return () => {
      alive = false;
      if (raf) window.cancelAnimationFrame(raf);
      if (wakeRef.current === wake) wakeRef.current = null;
      ro.disconnect();
    };
  }, [paused, phase, state, season, occasion]);

  return (
    <div ref={wrapperRef} className="site-ambient" data-atmosphere={state ?? "sun"} aria-hidden="true">
      <div className="hero-atmo-sky" />
      <div className="hero-atmo-aureole" />
      <div className="hero-atmo-specular" />
      <div className="hero-atmo-clouds" />
      {paused ? null : <canvas ref={canvasRef} className="hero-atmo-canvas" />}
    </div>
  );
}
