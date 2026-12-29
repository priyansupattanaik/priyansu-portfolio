"use client";

import { useEffect, useState } from "react";
import { FALLBACK_SOLAR_TIMING, parseSolarTiming, type SolarTiming } from "@/lib/atmosphere";
import { computeSolarSample, readSolarOverride } from "@/lib/solar";
import { applySolarToDom, SOLAR_INTERVAL_MS, WEATHER_INTERVAL_MS } from "@/lib/solar-sync";

/** Root-level solar clock: keeps every route on the same live light/dark theme. */
export function SolarSync() {
  const [timing, setTiming] = useState<SolarTiming>(FALLBACK_SOLAR_TIMING);

  useEffect(() => {
    const override = readSolarOverride();
    const update = () => {
      applySolarToDom(
        computeSolarSample({
          now: new Date(),
          sunriseIso: timing.sunrise,
          sunsetIso: timing.sunset,
          cloudCover: timing.cloudCover,
          override,
        }),
      );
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

  return null;
}
