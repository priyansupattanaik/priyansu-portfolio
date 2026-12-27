"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { SiteAmbient } from "@/components/sections/SiteAmbient";
import { FALLBACK_SOLAR_TIMING, parseSolarTiming, type SolarTiming } from "@/lib/atmosphere";
import { computeSolarSample, readSolarOverride, type SolarPhase, type SolarSample } from "@/lib/solar";

const SOLAR_INTERVAL_MS = 30_000;
const WEATHER_INTERVAL_MS = 30 * 60 * 1000;

function subscribeClient(): () => void {
  return () => {};
}
function clientMounted(): boolean {
  return true;
}
function serverMounted(): boolean {
  return false;
}

function applySolarToDom(sample: SolarSample): void {
  const docEl = document.documentElement;
  const themeColor = sample.theme === "dark" ? "#06080d" : "#f7f9fc";
  if (docEl.dataset.theme !== sample.theme) {
    docEl.dataset.theme = sample.theme;
    docEl.style.colorScheme = sample.theme;
  }
  docEl.dataset.solarPhase = sample.phase;
  docEl.style.setProperty("--solar-phase", sample.phase);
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
  const mounted = useSyncExternalStore(subscribeClient, clientMounted, serverMounted);
  const [timing, setTiming] = useState<SolarTiming>(FALLBACK_SOLAR_TIMING);
  const [solarPhase, setSolarPhase] = useState<SolarPhase>("night");

  useEffect(() => {
    const override = readSolarOverride();
    const update = () => {
      const sample = computeSolarSample({
        now: new Date(),
        sunriseIso: timing.sunrise,
        sunsetIso: timing.sunset,
        cloudCover: timing.cloudCover,
        override,
      });
      setSolarPhase((prev) => (prev === sample.phase ? prev : sample.phase));
      applySolarToDom(sample);
    };

    update();
    const liveFrame = window.requestAnimationFrame(() => {
      document.documentElement.dataset.solarLive = "true";
    });
    const clockInterval = window.setInterval(update, SOLAR_INTERVAL_MS);
    return () => {
      window.cancelAnimationFrame(liveFrame);
      window.clearInterval(clockInterval);
    };
  }, [timing.sunrise, timing.sunset, timing.cloudCover]);

  useEffect(() => {
    const controller = new AbortController();
    const refreshTiming = () => {
      fetch("/api/atmosphere", { signal: controller.signal })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (controller.signal.aborted) return;
          const next = parseSolarTiming(data);
          if (next && next.source === "live") setTiming(next);
        })
        .catch(() => {});
    };
    refreshTiming();
    const timingInterval = window.setInterval(refreshTiming, WEATHER_INTERVAL_MS);
    return () => {
      window.clearInterval(timingInterval);
      controller.abort();
    };
  }, []);

  return (
    <>
      <div className="hero-atmosphere" data-solar-phase={solarPhase} aria-hidden="true">
        <div className="hero-atmo-sky" />
        <div className="hero-atmo-aureole" />
        <div className="hero-atmo-shaft" />
      </div>
      {mounted ? createPortal(<SiteAmbient phase={solarPhase} />, document.body) : null}
    </>
  );
}
