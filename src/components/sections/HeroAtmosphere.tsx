"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { drawFrostRim, drawOccasionAccent, drawSeasonAccent } from "@/lib/atmosphere-art";
import { computeSnowMeltFactor, occasionPreview, resolveOccasion, resolveSeason } from "@/lib/calendar";
import { publishOccasion, useAtmosphereSearch } from "@/lib/atmosphere-client";
import { SiteAmbient } from "@/components/sections/SiteAmbient";
import {
  fallbackAtmosphere,
  isAtmosphereState,
  isSeason,
  isOccasionId,
  type AtmospherePayload,
  type AtmosphereState,
} from "@/lib/atmosphere";
import {
  computeSolarSample,
  isSolarPhase,
  type SolarPhase,
  type SolarSample,
} from "@/lib/solar";

type RainDrop = {
  x: number;
  y: number;
  len: number;
  speed: number;
  width: number;
  alpha: number;
  layer: 0 | 1 | 2;
  cobaltAccent: boolean;
};

type SplashRipple = {
  x: number;
  y: number;
  age: number;
  duration: number;
  maxRx: number;
  alpha: number;
};

type SnowFlake = {
  x: number;
  y: number;
  r: number;
  speedY: number;
  phase: number;
  swayAmp: number;
  alpha: number;
  layer: 0 | 1 | 2;
};

type DustMote = {
  u: number; // position along diagonal shaft (0..1)
  v: number; // lateral offset across shaft (-1..1)
  r: number;
  speedU: number;
  phase: number;
  alpha: number;
};

type StarPoint = {
  xRatio: number;
  yRatio: number;
  r: number;
  baseAlpha: number;
  phase: number;
  speed: number;
  glint: boolean;
};

type Meteor = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  len: number;
  age: number;
  duration: number;
};

const WIND_RAD = (14 * Math.PI) / 180;
const WIND_SIN = Math.sin(WIND_RAD);
const WIND_COS = Math.cos(WIND_RAD);
const TIMELAPSE_CYCLE_MS = 24_000;
const SOLAR_INTERVAL_MS = 30_000;

function seeded(index: number, salt: number): number {
  const x = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function subscribeReducedMotion(cb: () => void): () => void {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => {};
  }
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function getReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function subscribeTheme(cb: () => void): () => void {
  if (typeof document === "undefined") return () => {};
  const observer = new MutationObserver(cb);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => observer.disconnect();
}

function getTheme(): "dark" | "light" {
  if (typeof document === "undefined") return "dark";
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function subscribeClient(): () => void {
  return () => {};
}

let lockedAtmosphereSnapshot: AtmospherePayload | null | undefined;
let timelapseSnapshot: boolean | undefined;

function readLockedAtmosphere(): AtmospherePayload | null {
  if (lockedAtmosphereSnapshot !== undefined) return lockedAtmosphereSnapshot;
  const preview = new URLSearchParams(window.location.search).get("atmosphere");
  if (!isAtmosphereState(preview)) {
    lockedAtmosphereSnapshot = null;
    return lockedAtmosphereSnapshot;
  }
  lockedAtmosphereSnapshot = {
    state: preview,
    temperatureC: null,
    hemisphere: "north",
    country: null,
    cloudCover: preview === "rain" ? 72 : preview === "snow" ? 60 : 12,
    sunrise: null,
    sunset: null,
    source: "fallback",
  };
  return lockedAtmosphereSnapshot;
}

function readTimelapse(): boolean {
  if (timelapseSnapshot !== undefined) return timelapseSnapshot;
  timelapseSnapshot = new URLSearchParams(window.location.search).get("timelapse") === "true";
  return timelapseSnapshot;
}

function serverLockedAtmosphere(): AtmospherePayload | null {
  return null;
}

function serverTimelapse(): boolean {
  return false;
}

function clientMounted(): boolean {
  return true;
}

function serverMounted(): boolean {
  return false;
}

function subscribeHidden(cb: () => void): () => void {
  if (typeof document === "undefined") return () => {};
  document.addEventListener("visibilitychange", cb);
  return () => document.removeEventListener("visibilitychange", cb);
}

function getHidden(): boolean {
  if (typeof document === "undefined") return false;
  return document.hidden;
}

function makeRainDrops(w: number, h: number, count: number): RainDrop[] {
  return Array.from({ length: count }, (_, i) => {
    const layerRoll = seeded(i, 1);
    const layer: 0 | 1 | 2 = layerRoll < 0.28 ? 2 : layerRoll < 0.65 ? 1 : 0;
    const len =
      layer === 2
        ? 92 + seeded(i, 2) * 38
        : layer === 1
          ? 70 + seeded(i, 2) * 28
          : 55 + seeded(i, 2) * 20;
    const speed =
      layer === 2
        ? 1140 + seeded(i, 3) * 310
        : layer === 1
          ? 900 + seeded(i, 3) * 240
          : 750 + seeded(i, 3) * 160;
    const width =
      layer === 2
        ? 1.55 + seeded(i, 4) * 0.35
        : layer === 1
          ? 1.3 + seeded(i, 4) * 0.25
          : 1.1 + seeded(i, 4) * 0.2;
    const alpha =
      layer === 2
        ? 0.56 + seeded(i, 5) * 0.16
        : layer === 1
          ? 0.44 + seeded(i, 5) * 0.14
          : 0.32 + seeded(i, 5) * 0.12;
    return {
      x: seeded(i, 6) * (w + h * 0.35) - h * 0.15,
      y: seeded(i, 7) * h,
      len,
      speed,
      width,
      alpha,
      layer,
      cobaltAccent: seeded(i, 8) > 0.72,
    };
  });
}

function makeSnowFlakes(w: number, h: number, count: number): SnowFlake[] {
  return Array.from({ length: count }, (_, i) => {
    const layerRoll = seeded(i, 10);
    const layer: 0 | 1 | 2 = layerRoll < 0.24 ? 2 : layerRoll < 0.62 ? 1 : 0;
    const r =
      layer === 2
        ? 3.2 + seeded(i, 11) * 2.3
        : layer === 1
          ? 1.8 + seeded(i, 11) * 1.2
          : 1.0 + seeded(i, 11) * 0.6;
    const speedY =
      layer === 2
        ? 44 + seeded(i, 12) * 24
        : layer === 1
          ? 28 + seeded(i, 12) * 16
          : 16 + seeded(i, 12) * 12;
    const alpha =
      layer === 2
        ? 0.55 + seeded(i, 13) * 0.3
        : layer === 1
          ? 0.45 + seeded(i, 13) * 0.3
          : 0.25 + seeded(i, 13) * 0.2;
    return {
      x: seeded(i, 14) * w,
      y: seeded(i, 15) * h,
      r,
      speedY,
      phase: seeded(i, 16) * Math.PI * 2,
      swayAmp: 12 + seeded(i, 17) * 18,
      alpha,
      layer,
    };
  });
}

function makeDustMotes(count: number): DustMote[] {
  return Array.from({ length: count }, (_, i) => ({
    u: seeded(i, 20),
    v: seeded(i, 21) * 2 - 1,
    r: 1.1 + seeded(i, 22) * 1.7,
    speedU: 0.012 + seeded(i, 23) * 0.018,
    phase: seeded(i, 24) * Math.PI * 2,
    alpha: 0.25 + seeded(i, 25) * 0.4,
  }));
}

function makeStars(count: number): StarPoint[] {
  return Array.from({ length: count }, (_, i) => {
    const glint = i < 6;
    return {
      xRatio: 0.04 + seeded(i, 30) * 0.92,
      yRatio: 0.03 + seeded(i, 31) * 0.54,
      r: glint ? 2.0 + seeded(i, 32) * 0.6 : 1.0 + seeded(i, 32) * 1.1,
      baseAlpha: glint ? 0.62 + seeded(i, 33) * 0.28 : 0.28 + seeded(i, 33) * 0.42,
      phase: seeded(i, 34) * Math.PI * 2,
      speed: 0.45 + seeded(i, 35) * 0.85,
      glint,
    };
  });
}

function applySolarToDom(sample: SolarSample): void {
  const themeColor = sample.theme === "dark" ? "#06080d" : "#f7f9fc";
  const docEl = document.documentElement;
  if (docEl.dataset.theme !== sample.theme) {
    docEl.dataset.theme = sample.theme;
    docEl.style.colorScheme = sample.theme;
  }
  docEl.dataset.solarPhase = sample.phase;
  document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
    if (meta.getAttribute("content") !== themeColor) {
      meta.setAttribute("content", themeColor);
    }
  });

  docEl.style.setProperty("--sky-zenith", sample.zenithColor);
  docEl.style.setProperty("--sky-mid", sample.midColor);
  docEl.style.setProperty("--sky-horizon", sample.horizonColor);
  docEl.style.setProperty("--sun-x", `${sample.azimuthPct.toFixed(2)}%`);
  docEl.style.setProperty("--sun-y", `${sample.sunYPct.toFixed(2)}%`);
  docEl.style.setProperty("--atmo-warmth", sample.warmth.toFixed(3));
  docEl.style.setProperty("--cloud-atten", sample.cloudAttenuation.toFixed(3));
  docEl.style.setProperty("--day-w", sample.dayWeight.toFixed(3));
  docEl.style.setProperty("--golden-w", sample.goldenWeight.toFixed(3));
  docEl.style.setProperty("--twilight-w", sample.twilightWeight.toFixed(3));
  docEl.style.setProperty("--night-w", sample.nightWeight.toFixed(3));
}

export function HeroAtmosphere() {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rimRef = useRef<HTMLCanvasElement>(null);

  const lockedPayload = useSyncExternalStore(subscribeClient, readLockedAtmosphere, serverLockedAtmosphere);
  const [livePayload, setPayload] = useState<AtmospherePayload>(() => ({
    state: "sun",
    temperatureC: null,
    hemisphere: "north",
    country: null,
    cloudCover: 10,
    sunrise: null,
    sunset: null,
    source: "fallback",
  }));
  const payload = useMemo(() => lockedPayload ? { ...livePayload, state: lockedPayload.state, cloudCover: lockedPayload.cloudCover } : livePayload, [lockedPayload, livePayload]);
  const mounted = useSyncExternalStore(subscribeClient, clientMounted, serverMounted);
  const search = useAtmosphereSearch();
  const params = new URLSearchParams(search);
  const seasonParam = params.get("season");
  const occasionParam = params.get("occasion");
  const rawMelt = params.get("melt");
  const meltOverride = rawMelt !== null && rawMelt.trim() !== "" && Number.isFinite(Number(rawMelt))
    ? Math.max(0, Math.min(1, Number(rawMelt))) : null;
  const [today, setToday] = useState(() => new Date());
  const season = isSeason(seasonParam) ? seasonParam : resolveSeason(today, payload.hemisphere);
  const occasion = occasionParam === "none" ? null
    : isOccasionId(occasionParam) ? occasionPreview(occasionParam, today) : resolveOccasion(today, payload.country);
  const occasionId = occasion?.id ?? null;
  const occasionPhrase = occasion?.tickerPhrase ?? null;
  const dayWeightRef = useRef(0);

  useEffect(() => {
    const interval = window.setInterval(() => setToday(new Date()), 30_000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.season = season;
    root.dataset.occasion = occasionId ?? "";
    publishOccasion(occasionId ? { id: occasionId, label: occasion?.label ?? "", tickerPhrase: occasionPhrase } : null);
    return () => {
      delete root.dataset.season;
      delete root.dataset.occasion;
      publishOccasion(null);
    };
  }, [season, occasionId, occasionPhrase, occasion?.label]);

  const [solarPhase, setSolarPhase] = useState<SolarPhase>("night");
  const [inView, setInView] = useState(true);
  const timelapseParam = useSyncExternalStore(subscribeClient, readTimelapse, serverTimelapse);

  const nightWeightRef = useRef(0);
  const cloudAttenRef = useRef(0.1);
  const lockedAtmoRef = useRef<AtmosphereState | null>(null);

  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    () => false,
  );
  const theme = useSyncExternalStore(subscribeTheme, getTheme, () => "dark");
  const tabHidden = useSyncExternalStore(subscribeHidden, getHidden, () => false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const atmoParam = params.get("atmosphere");
    const locked = isAtmosphereState(atmoParam) ? atmoParam : null;
    lockedAtmoRef.current = locked;


    const controller = new AbortController();
    fetch("/api/atmosphere", { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: Partial<AtmospherePayload> | null) => {
        if (!data) return;
        const state = typeof data.state === "string" && isAtmosphereState(data.state) ? data.state : fallbackAtmosphere();
        const temperatureC = typeof data.temperatureC === "number" && Number.isFinite(data.temperatureC) ? data.temperatureC : null;
        setPayload({
          state,
          temperatureC,
          hemisphere: data.hemisphere === "south" ? "south" : "north",
          country: typeof data.country === "string" ? data.country : null,
          cloudCover:
            typeof data.cloudCover === "number" && Number.isFinite(data.cloudCover)
              ? Math.max(0, Math.min(100, data.cloudCover))
              : 15,
          sunrise: typeof data.sunrise === "string" ? data.sunrise : null,
          sunset: typeof data.sunset === "string" ? data.sunset : null,
          source: data.source === "live" ? "live" : "fallback",
        });
      })
      .catch(() => {
        // Keep time-of-day fallback silently.
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    const hero = rootRef.current?.closest("#hero");
    if (!hero) return;
    const observer = new IntersectionObserver(
      (entries) => {
        setInView(entries[0]?.isIntersecting ?? true);
      },
      { threshold: 0 },
    );
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  const paused = reducedMotion || tabHidden || !inView;
  const timelapseActive = timelapseParam && !reducedMotion;

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const solarParam = params.get("solar");
    const forcedPhase: SolarPhase | null = isSolarPhase(solarParam) ? solarParam : null;

    const updateSample = (now: Date, timelapseProgress?: number | null) => {
      const sample = computeSolarSample({
        now,
        sunriseIso: payload.sunrise,
        sunsetIso: payload.sunset,
        cloudCover: payload.cloudCover,
        atmosphereState: payload.state,
        overridePhase: forcedPhase,
        timelapseProgress,
      });
      dayWeightRef.current = sample.dayWeight;
      nightWeightRef.current = sample.nightWeight;
      cloudAttenRef.current = sample.cloudAttenuation;
      setSolarPhase((prev) => (prev === sample.phase ? prev : sample.phase));
      if (payload.state) {
        document.documentElement.dataset.atmosphere = payload.state;
      } else {
        delete document.documentElement.dataset.atmosphere;
      }
      applySolarToDom(sample);
    };

    updateSample(new Date());

    const liveFrame = window.requestAnimationFrame(() => {
      document.documentElement.dataset.solarLive = "true";
    });

    if (timelapseActive && !paused) {
      let rafId = 0;
      const startMs = performance.now();

      const step = (nowMs: number) => {
        const progress = ((nowMs - startMs) % TIMELAPSE_CYCLE_MS) / TIMELAPSE_CYCLE_MS;
        updateSample(new Date(), progress);
        rafId = window.requestAnimationFrame(step);
      };

      rafId = window.requestAnimationFrame(step);
      return () => {
        window.cancelAnimationFrame(liveFrame);
        window.cancelAnimationFrame(rafId);
      };
    }

    const intervalId = window.setInterval(() => {
      updateSample(new Date());
    }, SOLAR_INTERVAL_MS);

    return () => {
      window.cancelAnimationFrame(liveFrame);
      window.clearInterval(intervalId);
    };
  }, [payload, timelapseActive, paused]);

  useEffect(() => {
    if (paused && !reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rainDrops: RainDrop[] = [];
    let splashes: SplashRipple[] = [];
    let snowFlakes: SnowFlake[] = [];
    const dustMotes = makeDustMotes(28);
    const stars = makeStars(56);
    let meteor: Meteor | null = null;
    let nextMeteorAt = 2.4;

    const syncSize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const isMobile = width < 768;
      if (payload.state === "rain") {
        rainDrops = makeRainDrops(width, height, isMobile ? 65 : 110);
        splashes = [];
      } else if (payload.state === "snow" || season === "winter" || occasionId === "christmas") {
        snowFlakes = makeSnowFlakes(width, height, isMobile ? 50 : 85);
      }
    };

    syncSize();
    const resizeObserver = new ResizeObserver(syncSize);
    resizeObserver.observe(canvas);

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const drawRain = (dt: number, isDark: boolean) => {
      const dxFactor = -WIND_SIN;
      const dyFactor = WIND_COS;

      for (const drop of rainDrops) {
        drop.x += drop.speed * dxFactor * dt;
        drop.y += drop.speed * dyFactor * dt;

        const tailX = drop.x - drop.len * dxFactor;
        const tailY = drop.y - drop.len * dyFactor;

        const grad = ctx.createLinearGradient(tailX, tailY, drop.x, drop.y);
        if (isDark) {
          if (drop.cobaltAccent) {
            grad.addColorStop(0, "rgba(92, 130, 255, 0)");
            grad.addColorStop(0.65, `rgba(92, 130, 255, ${(drop.alpha * 0.5).toFixed(3)})`);
            grad.addColorStop(1, `rgba(195, 225, 255, ${Math.min(0.75, drop.alpha + 0.08).toFixed(3)})`);
          } else {
            grad.addColorStop(0, "rgba(195, 225, 255, 0)");
            grad.addColorStop(0.55, `rgba(195, 225, 255, ${(drop.alpha * 0.45).toFixed(3)})`);
            grad.addColorStop(1, `rgba(220, 238, 255, ${drop.alpha.toFixed(3)})`);
          }
        } else {
          const lightAlpha = drop.alpha * 0.72;
          grad.addColorStop(0, "rgba(28, 48, 98, 0)");
          grad.addColorStop(0.55, `rgba(28, 48, 98, ${(lightAlpha * 0.45).toFixed(3)})`);
          grad.addColorStop(1, `rgba(28, 48, 98, ${lightAlpha.toFixed(3)})`);
        }

        ctx.strokeStyle = grad;
        ctx.lineWidth = drop.width;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(drop.x, drop.y);
        ctx.stroke();

        if (
          drop.layer === 2 &&
          drop.y >= height * 0.82 &&
          drop.y <= height * 0.96 &&
          Math.random() < 0.14
        ) {
          if (splashes.length < 18) {
            splashes.push({
              x: drop.x,
              y: drop.y,
              age: 0,
              duration: 0.28,
              maxRx: 10 + Math.random() * 4,
              alpha: isDark ? 0.34 : 0.42,
            });
          }
          drop.y = -drop.len - Math.random() * 60;
          drop.x = Math.random() * (width + height * 0.35);
          continue;
        }

        if (drop.y - drop.len > height || drop.x < -140) {
          drop.y = -drop.len - Math.random() * 60;
          drop.x = Math.random() * (width + height * 0.35);
        }
      }

      for (let i = splashes.length - 1; i >= 0; i -= 1) {
        const s = splashes[i];
        s.age += dt;
        if (s.age >= s.duration) {
          splashes.splice(i, 1);
          continue;
        }
        const t = s.age / s.duration;
        const rx = 3 + (s.maxRx - 3) * t;
        const ry = rx * 0.34;
        const a = s.alpha * (1 - t);
        ctx.strokeStyle = isDark
          ? `rgba(195, 225, 255, ${a.toFixed(3)})`
          : `rgba(28, 48, 98, ${a.toFixed(3)})`;
        ctx.lineWidth = isDark ? 1 : 1.25;
        ctx.beginPath();
        ctx.ellipse(s.x, s.y, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    };

    const drawSnow = (dt: number, isDark: boolean, melt: number) => {
      const gust = Math.sin(elapsed * 0.35) * 26;
      const visible = snowFlakes.length * (1 - melt * 0.76);
      for (let index = 0; index < visible; index++) {
        const flake = snowFlakes[index];
        ctx.globalAlpha = Math.min(1, visible - index);
        flake.y += flake.speedY * dt;
        flake.x +=
          (gust * (0.45 + flake.layer * 0.3) +
            Math.sin(elapsed * 0.8 + flake.phase) * flake.swayAmp) *
          dt;

        if (flake.y > height + 10) {
          flake.y = -10;
          flake.x = Math.random() * width;
        } else if (flake.x > width + 14) {
          flake.x = -14;
        } else if (flake.x < -14) {
          flake.x = width + 14;
        }

        if (flake.layer === 2) {
          const g = ctx.createRadialGradient(flake.x, flake.y, 0, flake.x, flake.y, flake.r * (1 - melt * 0.22));
          if (isDark) {
            g.addColorStop(0, `rgba(247, 249, 252, ${flake.alpha.toFixed(3)})`);
            g.addColorStop(0.55, `rgba(168, 220, 255, ${(flake.alpha * 0.55).toFixed(3)})`);
            g.addColorStop(1, "rgba(168, 220, 255, 0)");
          } else {
            g.addColorStop(0, `rgba(255, 255, 255, ${Math.min(0.95, flake.alpha + 0.1).toFixed(3)})`);
            g.addColorStop(0.55, `rgba(110, 155, 215, ${(flake.alpha * 0.65).toFixed(3)})`);
            g.addColorStop(1, "rgba(110, 155, 215, 0)");
          }
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(flake.x, flake.y, flake.r * (1 - melt * 0.22), 0, Math.PI * 2);
          ctx.fill();
        } else {
          if (isDark) {
            ctx.fillStyle = `rgba(220, 238, 255, ${flake.alpha.toFixed(3)})`;
          } else {
            ctx.fillStyle = `rgba(110, 155, 215, ${(flake.alpha * 0.85).toFixed(3)})`;
          }
          ctx.beginPath();
          ctx.arc(flake.x, flake.y, flake.r * (1 - melt * 0.22), 0, Math.PI * 2);
          ctx.fill();

          if (!isDark && flake.layer === 1) {
            ctx.fillStyle = `rgba(255, 255, 255, ${(flake.alpha * 0.9).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(flake.x, flake.y, flake.r * (1 - melt * 0.22) * 0.48, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      ctx.globalAlpha = 1;
    };

    const drawSunMotes = (dt: number, isDark: boolean, strength: number) => {
      const originX = width * 0.86;
      const originY = -height * 0.06;
      const shaftLen = Math.hypot(width * 0.7, height * 0.95);
      const dirX = -0.52;
      const dirY = 0.854;
      const perpX = -dirY;
      const perpY = dirX;
      const halfSpread = width * 0.22;

      for (const m of dustMotes) {
        m.u += m.speedU * dt;
        if (m.u > 1) m.u -= 1;

        const driftV = m.v + Math.sin(elapsed * 0.45 + m.phase) * 0.06;
        const dist = m.u * shaftLen;
        const x = originX + dirX * dist + perpX * driftV * halfSpread;
        const y = originY + dirY * dist + perpY * driftV * halfSpread;

        const fadeEdge = Math.sin(m.u * Math.PI);
        const pulse = 0.65 + 0.35 * Math.sin(elapsed * 0.9 + m.phase);
        const a = m.alpha * fadeEdge * pulse * strength;
        if (a <= 0.02) continue;

        ctx.fillStyle = isDark
          ? `rgba(255, 224, 158, ${a.toFixed(3)})`
          : `rgba(214, 154, 52, ${(a * 0.75).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const drawNight = (dt: number, isDark: boolean, nightWeight: number) => {
      if (nightWeight <= 0.02) return;

      for (const s of stars) {
        const x = s.xRatio * width;
        const y = s.yRatio * height;
        const twinkle = 0.58 + 0.42 * Math.sin(elapsed * s.speed + s.phase);
        const a = s.baseAlpha * twinkle * nightWeight * (isDark ? 1 : 0.45);
        if (a <= 0.015) continue;

        ctx.fillStyle = isDark
          ? `rgba(224, 236, 255, ${a.toFixed(3)})`
          : `rgba(47, 75, 255, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, s.r, 0, Math.PI * 2);
        ctx.fill();

        if (s.glint) {
          const arm = s.r * 2.6;
          ctx.strokeStyle = isDark
            ? `rgba(210, 228, 255, ${(a * 0.6).toFixed(3)})`
            : `rgba(47, 75, 255, ${(a * 0.5).toFixed(3)})`;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(x - arm, y);
          ctx.lineTo(x + arm, y);
          ctx.moveTo(x, y - arm);
          ctx.lineTo(x, y + arm);
          ctx.stroke();
        }
      }

      if (!meteor && elapsed >= nextMeteorAt && nightWeight > 0.25) {
        const startX = width * (0.45 + Math.random() * 0.42);
        const startY = height * (0.05 + Math.random() * 0.14);
        meteor = {
          x: startX,
          y: startY,
          vx: -680,
          vy: 290,
          len: 120,
          age: 0,
          duration: 0.65,
        };
        nextMeteorAt = elapsed + 7 + Math.random() * 4;
      }

      if (meteor) {
        meteor.age += dt;
        if (meteor.age >= meteor.duration) {
          meteor = null;
        } else {
          meteor.x += meteor.vx * dt;
          meteor.y += meteor.vy * dt;
          const progress = meteor.age / meteor.duration;
          const fade = Math.sin(progress * Math.PI) * nightWeight;
          const mag = Math.hypot(meteor.vx, meteor.vy);
          const tx = meteor.x - (meteor.vx / mag) * meteor.len;
          const ty = meteor.y - (meteor.vy / mag) * meteor.len;

          const mg = ctx.createLinearGradient(tx, ty, meteor.x, meteor.y);
          mg.addColorStop(0, "rgba(168, 220, 255, 0)");
          mg.addColorStop(
            1,
            isDark
              ? `rgba(235, 245, 255, ${(0.85 * fade).toFixed(3)})`
              : `rgba(47, 75, 255, ${(0.65 * fade).toFixed(3)})`,
          );
          ctx.strokeStyle = mg;
          ctx.lineWidth = 1.6;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.lineTo(meteor.x, meteor.y);
          ctx.stroke();
        }
      }
    };

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      const isDark = document.documentElement.dataset.theme !== "light";
      const nightWeight =
        lockedAtmoRef.current === "night"
          ? 1
          : payload.state === "night"
            ? Math.max(nightWeightRef.current, 0.85)
            : nightWeightRef.current;

      const melt = season === "winter" && payload.state !== "rain"
        ? meltOverride ?? computeSnowMeltFactor(season, dayWeightRef.current, payload.temperatureC, payload.state) : 0;
      ctx.clearRect(0, 0, width, height);

      if (reducedMotion) {
        drawOccasionAccent(ctx, width, height, 0.7, occasionId);
      } else if (payload.state === "rain") {
        drawRain(dt, isDark);
      } else if (payload.state === "snow") {
        drawSnow(dt, isDark, 0);
      } else {
        if (nightWeight > 0.02) {
          drawNight(dt, isDark, nightWeight);
        }
        const winterSky = season === "winter" || occasionId === "christmas";
        const sunStrength = winterSky
          ? Math.min(dayWeightRef.current, Math.max(0, 1 - nightWeight)) * (1 - cloudAttenRef.current * 0.7)
          : Math.max(0, 1 - nightWeight) * (1 - cloudAttenRef.current * 0.7);
        if (winterSky ? sunStrength > 0.02 : payload.state === "sun" && sunStrength > 0.05) {
          drawSunMotes(dt, isDark, sunStrength);
        }
        if (winterSky) drawSnow(dt, isDark, melt);
      }

      if (!reducedMotion) {
        if (payload.state !== "rain" && payload.state !== "snow" && season !== "winter")
          drawSeasonAccent(ctx, width, height, elapsed, season);
        drawOccasionAccent(ctx, width, height, elapsed, occasionId);
      }
      const rim = rimRef.current;
      const rimCtx = rim?.getContext("2d");
      if (season === "winter" && payload.state !== "rain" && rim && rimCtx) {
        const rimHeight = 44;
        if (rim.width !== Math.round(width * dpr) || rim.height !== Math.round(rimHeight * dpr)) {
          rim.width = Math.round(width * dpr);
          rim.height = Math.round(rimHeight * dpr);
        }
        rimCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        rimCtx.clearRect(0, 0, width, rimHeight);
        drawFrostRim(rimCtx, width, rimHeight - 30, reducedMotion ? 0 : elapsed, reducedMotion ? 0 : melt);
      }
      if (!reducedMotion) rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
    };
  }, [payload.state, payload.temperatureC, theme, paused, reducedMotion, season, occasionId, meltOverride]);

  const showSunbeams =
    payload.state !== "rain" &&
    payload.state !== "snow" &&
    (payload.state === "sun" ||
      solarPhase === "dawn" ||
      solarPhase === "golden" ||
      solarPhase === "day");

  return (
    <div
      ref={rootRef}
      className="hero-atmosphere"
      data-atmosphere={payload.state}
      data-season={mounted ? season : undefined}
      data-occasion={mounted ? occasionId ?? "" : undefined}
      data-solar-phase={solarPhase}
      data-sunbeams={showSunbeams ? "true" : "false"}
      data-timelapse={timelapseActive ? "true" : "false"}
      data-paused={paused ? "true" : "false"}
      aria-hidden="true"
    >
      <div className="hero-atmo-sky" />
      <div className="hero-atmo-aureole" />
      <div className="hero-atmo-specular" />
      <div className="hero-atmo-clouds" />

      {showSunbeams ? (
        <div className="hero-atmo-sunbeams">
          <svg
            className="hero-atmo-sunbeams-svg"
            viewBox="0 0 1200 760"
            preserveAspectRatio="xMaxYMin slice"
          >
            <defs>
              <linearGradient id="sun-shaft-primary" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="var(--sun-core)" stopOpacity="1" />
                <stop offset="48%" stopColor="var(--sun-mid)" stopOpacity="0.65" />
                <stop offset="100%" stopColor="var(--sun-mid)" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="sun-shaft-secondary" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="var(--sun-mid)" stopOpacity="0.9" />
                <stop offset="60%" stopColor="var(--sun-mid)" stopOpacity="0.28" />
                <stop offset="100%" stopColor="var(--sun-mid)" stopOpacity="0" />
              </linearGradient>
            </defs>
            <polygon points="840,-40 1010,-40 610,760 440,760" fill="url(#sun-shaft-primary)" />
            <polygon points="1045,-40 1190,-40 820,760 675,760" fill="url(#sun-shaft-secondary)" />
            <polygon points="695,-40 785,-40 365,760 275,760" fill="url(#sun-shaft-secondary)" />
          </svg>
        </div>
      ) : null}

      <canvas ref={canvasRef} className="hero-atmo-canvas" />
      {mounted && season === "winter" && payload.state !== "rain" ? <canvas ref={rimRef} className="hero-frost-rim" /> : null}
      {mounted
        ? createPortal(
            <SiteAmbient
              state={payload.state}
              phase={solarPhase}
              season={season}
              paused={reducedMotion || tabHidden}
            />,
            document.body,
          )
        : null}
    </div>
  );
}
