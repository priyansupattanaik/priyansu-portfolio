export type SolarPhase = "night" | "twilight" | "dawn" | "golden" | "day" | "dusk";
export type SolarOverride = Exclude<SolarPhase, never>;
export type ThemePreference = "light" | "dark" | "solar";

/** localStorage key for the manual theme choice. "solar" clears it. */
export const THEME_PREF_KEY = "theme-override";
/** Window event fired when the manual theme choice changes. */
export const THEME_PREF_EVENT = "theme-preference-change";

export type SolarSample = {
  phase: SolarPhase;
  theme: "dark" | "light";
  elevationDeg: number;
  azimuthPct: number;
  sunYPct: number;
  dayWeight: number;
  twilightWeight: number;
  goldenWeight: number;
  nightWeight: number;
  cloudAttenuation: number;
  zenithColor: string;
  midColor: string;
  horizonColor: string;
  warmth: number;
};

type Rgb = readonly [number, number, number];
type SkyPalette = { zenith: Rgb; mid: Rgb; horizon: Rgb };

const DEFAULT_SUNRISE_HOUR = 6.0;
const DEFAULT_SUNSET_HOUR = 18.5;

const NIGHT_PALETTE: SkyPalette = {
  zenith: [5, 7, 12],
  mid: [9, 14, 24],
  horizon: [17, 26, 43],
};

const TWILIGHT_PALETTE: SkyPalette = {
  zenith: [13, 24, 46],
  mid: [30, 49, 82],
  horizon: [84, 80, 106],
};

const GOLDEN_PALETTE: SkyPalette = {
  zenith: [47, 90, 150],
  mid: [232, 225, 213],
  horizon: [244, 162, 97],
};

const DAY_PALETTE: SkyPalette = {
  zenith: [223, 233, 251],
  mid: [238, 244, 253],
  horizon: [247, 249, 252],
};

const OVERCAST_DAY: Rgb = [148, 160, 176];
const OVERCAST_NIGHT: Rgb = [22, 29, 40];

const OVERRIDES: Readonly<Record<SolarOverride, { elevationDeg: number; isMorning: boolean }>> = {
  night: { elevationDeg: -14, isMorning: true },
  twilight: { elevationDeg: -4, isMorning: true },
  dusk: { elevationDeg: -4, isMorning: false },
  dawn: { elevationDeg: 6, isMorning: true },
  golden: { elevationDeg: 6, isMorning: false },
  day: { elevationDeg: 40, isMorning: true },
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function parseIsoHour(iso: string | null | undefined, fallback: number): number {
  if (!iso) return fallback;
  const match = /T(\d{2}):(\d{2})(?::(\d{2}))?/.exec(iso);
  if (!match) return fallback;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  const seconds = match[3] ? Number(match[3]) : 0;
  if (!Number.isFinite(hours) || !Number.isFinite(minutes) || !Number.isFinite(seconds)) {
    return fallback;
  }
  return clamp(hours + minutes / 60 + seconds / 3600, 0, 24);
}

function toHex(rgb: Rgb): string {
  const r = clamp(Math.round(rgb[0]), 0, 255).toString(16).padStart(2, "0");
  const g = clamp(Math.round(rgb[1]), 0, 255).toString(16).padStart(2, "0");
  const b = clamp(Math.round(rgb[2]), 0, 255).toString(16).padStart(2, "0");
  return `#${r}${g}${b}`;
}

function mixRgb(a: Rgb, b: Rgb, t: number): Rgb {
  const k = clamp(t, 0, 1);
  return [
    a[0] + (b[0] - a[0]) * k,
    a[1] + (b[1] - a[1]) * k,
    a[2] + (b[2] - a[2]) * k,
  ];
}

function blendPalettes(
  nightW: number,
  twilightW: number,
  goldenW: number,
  dayW: number,
  cloudAttenuation: number,
): { zenithColor: string; midColor: string; horizonColor: string } {
  const blendChannel = (key: keyof SkyPalette): Rgb => [
    NIGHT_PALETTE[key][0] * nightW +
      TWILIGHT_PALETTE[key][0] * twilightW +
      GOLDEN_PALETTE[key][0] * goldenW +
      DAY_PALETTE[key][0] * dayW,
    NIGHT_PALETTE[key][1] * nightW +
      TWILIGHT_PALETTE[key][1] * twilightW +
      GOLDEN_PALETTE[key][1] * goldenW +
      DAY_PALETTE[key][1] * dayW,
    NIGHT_PALETTE[key][2] * nightW +
      TWILIGHT_PALETTE[key][2] * twilightW +
      GOLDEN_PALETTE[key][2] * goldenW +
      DAY_PALETTE[key][2] * dayW,
  ];

  const overcastTarget = mixRgb(OVERCAST_NIGHT, OVERCAST_DAY, dayW + goldenW * 0.7);
  const cloudMix = cloudAttenuation * 0.32;

  return {
    zenithColor: toHex(mixRgb(blendChannel("zenith"), overcastTarget, cloudMix)),
    midColor: toHex(mixRgb(blendChannel("mid"), overcastTarget, cloudMix * 0.85)),
    horizonColor: toHex(mixRgb(blendChannel("horizon"), overcastTarget, cloudMix * 0.7)),
  };
}

function derivePhase(elevationDeg: number, isMorning: boolean): SolarPhase {
  if (elevationDeg < -8) return "night";
  if (elevationDeg < 0) return isMorning ? "twilight" : "dusk";
  if (elevationDeg < 14) return isMorning ? "dawn" : "golden";
  return "day";
}

export function readSolarOverride(): SolarOverride | null {
  if (typeof window === "undefined") return null;
  const value = new URLSearchParams(window.location.search).get("solar");
  if (value === null) return null;
  return value in OVERRIDES ? (value as SolarOverride) : null;
}

/** Accepts only the three supported theme choices; anything else falls back to solar. */
export function normalizeThemePreference(value: unknown): ThemePreference {
  return value === "light" || value === "dark" || value === "solar" ? value : "solar";
}

/** Reads the persisted manual theme choice. Returns "solar" when unset or unavailable. */
export function readThemePreference(): ThemePreference {
  if (typeof window === "undefined") return "solar";
  try {
    return normalizeThemePreference(window.localStorage.getItem(THEME_PREF_KEY));
  } catch {
    return "solar";
  }
}

/** Persists the manual theme choice and notifies listeners so the theme reacts without a reload. */
export function writeThemePreference(value: ThemePreference): ThemePreference {
  const next = normalizeThemePreference(value);
  if (typeof window === "undefined") return next;
  try {
    if (next === "solar") window.localStorage.removeItem(THEME_PREF_KEY);
    else window.localStorage.setItem(THEME_PREF_KEY, next);
  } catch {
    // Storage may be unavailable in private browsing; the live event still applies the choice.
  }
  window.dispatchEvent(new CustomEvent<ThemePreference>(THEME_PREF_EVENT, { detail: next }));
  return next;
}

/**
 * Applies a manual Light or Dark choice on top of the solar sample.
 * "solar" returns the sample unchanged so auto-sync keeps working.
 */
export function applyThemePreference(sample: SolarSample, preference: ThemePreference): SolarSample {
  if (preference === "solar") return sample;
  return {
    ...sample,
    theme: preference,
    phase: preference === "light" ? "day" : "night",
  };
}

/**
 * Continuous solar geometry, theme, and sky tints from the local clock and
 * sunrise/sunset timing. No weather state or seasonal scenes.
 */
export function computeSolarSample(
  options: {
    now?: Date;
    sunriseIso?: string | null;
    sunsetIso?: string | null;
    cloudCover?: number | null;
    override?: SolarOverride | null;
  } = {},
): SolarSample {
  const { now = new Date(), sunriseIso, sunsetIso, cloudCover = 0, override = null } = options;

  let sunriseHour = parseIsoHour(sunriseIso, DEFAULT_SUNRISE_HOUR);
  let sunsetHour = parseIsoHour(sunsetIso, DEFAULT_SUNSET_HOUR);
  if (sunsetHour - sunriseHour < 4) {
    sunriseHour = DEFAULT_SUNRISE_HOUR;
    sunsetHour = DEFAULT_SUNSET_HOUR;
  }

  const hourOfDay = now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;
  const solarNoon = (sunriseHour + sunsetHour) / 2;
  const isMorning = hourOfDay < solarNoon;
  let elevationDeg: number;
  let azimuthPct: number;

  if (override) {
    elevationDeg = OVERRIDES[override].elevationDeg;
    azimuthPct = override === "dawn" || override === "golden" ? 22 : 50;
  } else if (hourOfDay >= sunriseHour && hourOfDay <= sunsetHour) {
    const u = (hourOfDay - sunriseHour) / (sunsetHour - sunriseHour);
    elevationDeg = 65 * Math.sin(Math.PI * u);
    azimuthPct = 10 + 80 * u;
  } else {
    const nightLength = 24 - (sunsetHour - sunriseHour);
    const hoursSinceSunset =
      hourOfDay > sunsetHour ? hourOfDay - sunsetHour : hourOfDay + (24 - sunsetHour);
    const v = clamp(hoursSinceSunset / nightLength, 0, 1);
    elevationDeg = -18 * Math.sin(Math.PI * v);
    azimuthPct = 90 - 80 * v;
  }

  elevationDeg = clamp(elevationDeg, -18, 65);
  azimuthPct = clamp(azimuthPct, 10, 90);
  const sunYPct = clamp(88 - 76 * ((elevationDeg + 18) / 83), 12, 88);

  const phase = override ?? derivePhase(elevationDeg, isMorning);
  const theme: "dark" | "light" = elevationDeg < -2 ? "dark" : "light";

  const nightRaw = smoothstep(0, -10, elevationDeg);
  const twilightRaw =
    elevationDeg >= -12 && elevationDeg <= 6
      ? Math.exp(-Math.pow((elevationDeg + 4) / 4.5, 2))
      : 0;
  const goldenRaw =
    elevationDeg >= -6 && elevationDeg <= 22
      ? Math.exp(-Math.pow((elevationDeg - 5) / 6.5, 2))
      : 0;
  const dayRaw = smoothstep(6, 24, elevationDeg);

  const totalWeight = nightRaw + twilightRaw + goldenRaw + dayRaw || 1;
  const nightWeight = nightRaw / totalWeight;
  const twilightWeight = twilightRaw / totalWeight;
  const goldenWeight = goldenRaw / totalWeight;
  const dayWeight = dayRaw / totalWeight;

  const cloudAttenuation = clamp((cloudCover ?? 0) / 100, 0, 1);
  const { zenithColor, midColor, horizonColor } = blendPalettes(
    nightWeight,
    twilightWeight,
    goldenWeight,
    dayWeight,
    cloudAttenuation,
  );

  const warmth = clamp(goldenWeight + twilightWeight * 0.25, 0, 1);

  return {
    phase,
    theme,
    elevationDeg,
    azimuthPct,
    sunYPct,
    dayWeight,
    twilightWeight,
    goldenWeight,
    nightWeight,
    cloudAttenuation,
    zenithColor,
    midColor,
    horizonColor,
    warmth,
  };
}
