import type { SolarPhase, SolarSample } from "@/lib/solar";

export const SOLAR_INTERVAL_MS = 30_000;
export const WEATHER_INTERVAL_MS = 30 * 60 * 1000;

export const SOLAR_THEME_KEY = "solar-theme";
export const SOLAR_PHASE_KEY = "solar-phase";

let currentPhase: SolarPhase = "night";
const listeners = new Set<() => void>();

export function getSolarPhase(): SolarPhase {
  return currentPhase;
}

export function subscribeSolar(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Publishes the active solar theme/tints to the DOM and caches it for same-session navigations. */
export function applySolarToDom(sample: SolarSample): void {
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

  try {
    sessionStorage.setItem(SOLAR_THEME_KEY, sample.theme);
    sessionStorage.setItem(SOLAR_PHASE_KEY, sample.phase);
  } catch {
    // Storage may be unavailable in private browsing; the in-memory theme still applies.
  }

  if (currentPhase !== sample.phase) {
    currentPhase = sample.phase;
    listeners.forEach((listener) => listener());
  }
}
