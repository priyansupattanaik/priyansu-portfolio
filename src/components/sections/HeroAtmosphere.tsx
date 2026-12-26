"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  fallbackAtmosphere,
  isAtmosphereState,
  type AtmosphereState,
} from "@/lib/atmosphere";

type ThemeMode = "dark" | "light";

interface StarSpec {
  left: string;
  top: string;
  size: number;
  baseOpacity: number;
  duration: string;
  delay: string;
  tone: "ice" | "paper" | "cobalt";
}

// 16 deterministic pinpoint stars strictly inside the top 38% atmospheric band
const NIGHT_STARS: readonly StarSpec[] = [
  { left: "6%", top: "14%", size: 1.5, baseOpacity: 0.55, duration: "6.4s", delay: "-1.2s", tone: "ice" },
  { left: "13%", top: "28%", size: 1, baseOpacity: 0.4, duration: "7.8s", delay: "-3.4s", tone: "paper" },
  { left: "19%", top: "9%", size: 2, baseOpacity: 0.72, duration: "5.8s", delay: "-0.6s", tone: "ice" },
  { left: "26%", top: "22%", size: 1.5, baseOpacity: 0.48, duration: "8.2s", delay: "-4.1s", tone: "cobalt" },
  { left: "33%", top: "11%", size: 1, baseOpacity: 0.42, duration: "6.9s", delay: "-2.3s", tone: "paper" },
  { left: "41%", top: "31%", size: 1.5, baseOpacity: 0.5, duration: "7.4s", delay: "-5.0s", tone: "ice" },
  { left: "48%", top: "8%", size: 2, baseOpacity: 0.68, duration: "6.1s", delay: "-1.8s", tone: "paper" },
  { left: "54%", top: "19%", size: 1, baseOpacity: 0.36, duration: "8.6s", delay: "-3.9s", tone: "cobalt" },
  { left: "61%", top: "12%", size: 1.5, baseOpacity: 0.62, duration: "5.9s", delay: "-0.9s", tone: "ice" },
  { left: "67%", top: "34%", size: 1, baseOpacity: 0.38, duration: "7.5s", delay: "-4.7s", tone: "paper" },
  { left: "73%", top: "16%", size: 2, baseOpacity: 0.75, duration: "6.6s", delay: "-2.5s", tone: "ice" },
  { left: "79%", top: "26%", size: 1.5, baseOpacity: 0.52, duration: "8.0s", delay: "-1.4s", tone: "cobalt" },
  { left: "84%", top: "7%", size: 1.5, baseOpacity: 0.64, duration: "6.2s", delay: "-3.1s", tone: "paper" },
  { left: "89%", top: "21%", size: 1, baseOpacity: 0.45, duration: "7.2s", delay: "-5.3s", tone: "ice" },
  { left: "93%", top: "13%", size: 2, baseOpacity: 0.7, duration: "5.7s", delay: "-2.0s", tone: "ice" },
  { left: "96%", top: "35%", size: 1, baseOpacity: 0.4, duration: "8.4s", delay: "-4.2s", tone: "paper" },
];

const RAIN_ANGLE_RAD = (12 * Math.PI) / 180;
const RAIN_SLOPE_X = Math.tan(RAIN_ANGLE_RAD);
const RAIN_COUNT = 40;
const SNOW_COUNT = 32;

interface RainDrop {
  x: number;
  y: number;
  len: number;
  speed: number;
  width: number;
  opacity: number;
  cobaltTint: boolean;
}

interface SnowFlake {
  x: number;
  y: number;
  radius: number;
  speed: number;
  opacity: number;
  driftAmp: number;
  driftFreq: number;
  phase: number;
  foreground: boolean;
}

function subscribeReducedMotion(onStoreChange: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", onStoreChange);
  return () => mq.removeEventListener("change", onStoreChange);
}

function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getReducedMotionServerSnapshot() {
  return false;
}

function subscribeTheme(onStoreChange: () => void) {
  const observer = new MutationObserver(onStoreChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => observer.disconnect();
}

function getThemeSnapshot(): ThemeMode {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function getThemeServerSnapshot(): ThemeMode {
  return "light";
}

function subscribeVisibility(onStoreChange: () => void) {
  document.addEventListener("visibilitychange", onStoreChange);
  return () => document.removeEventListener("visibilitychange", onStoreChange);
}

function getHiddenSnapshot() {
  return document.hidden;
}

function getHiddenServerSnapshot() {
  return false;
}

function createRainDrops(width: number, height: number): RainDrop[] {
  const drops: RainDrop[] = [];
  for (let i = 0; i < RAIN_COUNT; i++) {
    const depth = (i % 5) / 4; // 0..1 deterministic depth distribution
    drops.push({
      x: Math.random() * (width + 120) - 40,
      y: Math.random() * height,
      len: 14 + depth * 18 + Math.random() * 4,
      speed: 480 + depth * 320 + Math.random() * 40,
      width: 0.75 + depth * 0.4,
      opacity: 0.14 + depth * 0.22,
      cobaltTint: i % 3 === 0,
    });
  }
  return drops;
}

function createSnowFlakes(width: number, height: number): SnowFlake[] {
  const flakes: SnowFlake[] = [];
  for (let i = 0; i < SNOW_COUNT; i++) {
    const foreground = i < 14;
    flakes.push({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: foreground ? 1.1 + Math.random() * 0.5 : 0.7 + Math.random() * 0.3,
      speed: foreground ? 32 + Math.random() * 18 : 18 + Math.random() * 12,
      opacity: foreground ? 0.44 + Math.random() * 0.28 : 0.2 + Math.random() * 0.18,
      driftAmp: foreground ? 14 + Math.random() * 10 : 8 + Math.random() * 7,
      driftFreq: foreground ? 0.75 + Math.random() * 0.45 : 0.5 + Math.random() * 0.35,
      phase: Math.random() * Math.PI * 2,
      foreground,
    });
  }
  return flakes;
}

export function HeroAtmosphere() {
  const [state, setState] = useState<AtmosphereState>("sun");
  const [heroVisible, setHeroVisible] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getThemeServerSnapshot,
  );
  const docHidden = useSyncExternalStore(
    subscribeVisibility,
    getHiddenSnapshot,
    getHiddenServerSnapshot,
  );

  const paused = reducedMotion || docHidden || !heroVisible;

  // Resolve initial atmosphere state from ?atmosphere= or fallback + /api/atmosphere
  useEffect(() => {
    let cancelled = false;
    const param = new URLSearchParams(window.location.search).get("atmosphere");

    if (isAtmosphereState(param)) {
      queueMicrotask(() => {
        if (!cancelled) setState(param);
      });
      return () => {
        cancelled = true;
      };
    }

    queueMicrotask(() => {
      if (!cancelled) setState(fallbackAtmosphere());
    });

    fetch("/api/atmosphere")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { state?: unknown } | null) => {
        if (!cancelled && typeof data?.state === "string" && isAtmosphereState(data.state)) {
          setState(data.state);
        }
      })
      .catch(() => {
        // Keep local fallback when offline or endpoint is unavailable
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Pause simulation when #hero scrolls out of viewport
  useEffect(() => {
    const heroEl = document.getElementById("hero");
    if (!heroEl) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setHeroVisible(entry.isIntersecting);
        }
      },
      { threshold: 0.01 },
    );

    observer.observe(heroEl);
    return () => observer.disconnect();
  }, []);

  // High-DPI dt-normalized canvas loop for rain & snow
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (reducedMotion || paused || (state !== "rain" && state !== "snow")) {
      return;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let drops: RainDrop[] = [];
    let flakes: SnowFlake[] = [];

    const syncSize = () => {
      const parent = canvas.parentElement;
      const rect = (parent ?? canvas).getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (state === "rain") {
        drops = createRainDrops(width, height);
      } else {
        flakes = createSnowFlakes(width, height);
      }
    };

    syncSize();

    const resizeObserver = new ResizeObserver(() => {
      syncSize();
    });
    resizeObserver.observe(canvas.parentElement ?? canvas);

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    const isDark = theme === "dark";

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      ctx.clearRect(0, 0, width, height);

      if (state === "rain") {
        ctx.lineCap = "round";
        for (let i = 0; i < drops.length; i++) {
          const d = drops[i];
          const dy = d.speed * dt;
          const dx = -dy * RAIN_SLOPE_X;
          d.x += dx;
          d.y += dy;

          if (d.y - d.len > height || d.x < -60) {
            d.y = -d.len - Math.random() * 40;
            d.x = Math.random() * (width + 120) - 20;
          }

          const endX = d.x - d.len * RAIN_SLOPE_X;
          const endY = d.y + d.len;

          if (isDark) {
            ctx.strokeStyle = d.cobaltTint
              ? `rgba(47, 75, 255, ${(d.opacity * 1.15).toFixed(3)})`
              : `rgba(168, 220, 255, ${d.opacity.toFixed(3)})`;
          } else {
            ctx.strokeStyle = d.cobaltTint
              ? `rgba(47, 75, 255, ${(d.opacity * 0.9).toFixed(3)})`
              : `rgba(12, 16, 24, ${(d.opacity * 0.55).toFixed(3)})`;
          }

          ctx.lineWidth = d.width;
          ctx.beginPath();
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(endX, endY);
          ctx.stroke();
        }
      } else {
        for (let i = 0; i < flakes.length; i++) {
          const f = flakes[i];
          f.y += f.speed * dt;
          f.x += Math.sin(elapsed * f.driftFreq + f.phase) * f.driftAmp * dt;

          if (f.y - f.radius > height) {
            f.y = -f.radius - Math.random() * 20;
            f.x = Math.random() * width;
          }
          if (f.x < -8) f.x = width + 8;
          if (f.x > width + 8) f.x = -8;

          if (isDark) {
            ctx.fillStyle = f.foreground
              ? `rgba(247, 249, 252, ${f.opacity.toFixed(3)})`
              : `rgba(168, 220, 255, ${f.opacity.toFixed(3)})`;
          } else {
            ctx.fillStyle = f.foreground
              ? `rgba(47, 75, 255, ${(f.opacity * 0.52).toFixed(3)})`
              : `rgba(12, 16, 24, ${(f.opacity * 0.34).toFixed(3)})`;
          }

          ctx.beginPath();
          ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      ctx.clearRect(0, 0, width, height);
    };
  }, [state, paused, reducedMotion, theme]);

  return (
    <div
      className="hero-atmosphere"
      data-atmosphere={state}
      data-paused={paused ? "true" : "false"}
      aria-hidden="true"
    >
      <div className="hero-atmo-wash" />

      {state === "sun" ? (
        <svg
          className="hero-atmo-sunbeams"
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMaxYMin slice"
          focusable="false"
        >
          <defs>
            <linearGradient id="atmo-beam-primary" x1="100%" y1="0%" x2="25%" y2="85%">
              <stop offset="0%" stopColor="var(--atmo-beam-core)" stopOpacity="1" />
              <stop offset="55%" stopColor="var(--atmo-beam-mid)" stopOpacity="0.45" />
              <stop offset="100%" stopColor="var(--atmo-beam-mid)" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="atmo-beam-secondary" x1="100%" y1="0%" x2="35%" y2="80%">
              <stop offset="0%" stopColor="var(--atmo-beam-edge)" stopOpacity="0.85" />
              <stop offset="60%" stopColor="var(--atmo-beam-mid)" stopOpacity="0.25" />
              <stop offset="100%" stopColor="var(--atmo-beam-mid)" stopOpacity="0" />
            </linearGradient>
          </defs>
          <polygon points="1040,0 1230,0 670,900 450,900" fill="url(#atmo-beam-primary)" />
          <polygon points="1275,0 1390,0 870,900 735,900" fill="url(#atmo-beam-secondary)" />
          <polygon points="880,0 960,0 415,900 320,900" fill="url(#atmo-beam-secondary)" />
        </svg>
      ) : null}

      {state === "night" ? (
        <div className="hero-atmo-stars">
          {NIGHT_STARS.map((star, index) => (
            <span
              key={index}
              className={`hero-atmo-star hero-atmo-star--${star.tone}`}
              style={{
                left: star.left,
                top: star.top,
                width: `${star.size}px`,
                height: `${star.size}px`,
                opacity: star.baseOpacity,
                animationDuration: star.duration,
                animationDelay: star.delay,
              }}
            />
          ))}
        </div>
      ) : null}

      {(state === "rain" || state === "snow") && !reducedMotion ? (
        <canvas ref={canvasRef} className="hero-atmo-canvas" />
      ) : null}
    </div>
  );
}
