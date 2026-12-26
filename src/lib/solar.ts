import type { AtmosphereState } from "@/lib/atmosphere";

export type SolarPhase = "night" | "twilight" | "dawn" | "golden" | "day" | "dusk";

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

type SkyPalette = {
  zenith: Rgb;
  mid: Rgb;
  horizon: Rgb;
};

const SOLAR_PHASES: ReadonlySet<string> = new Set<SolarPhase>([
  "night",
  "twilight",
  "dawn",
  "golden",
  "day",
  "dusk",
]);

const DEFAULT_SUNRISE_HOUR = 6.0;
const DEFAULT_SUNSET_HOUR = 18.5;

const OVERRIDE_PRESETS: Record<
  SolarPhase,
  { elevationDeg: number; isMorning: boolean; azimuthPct: number }
> = {
  night: { elevationDeg: -14, isMorning: false, azimuthPct: 50 },
  twilight: { elevationDeg: -5, isMorning: true, azimuthPct: 14 },
  dawn: { elevationDeg: 3, isMorning: true, azimuthPct: 22 },
  golden: { elevationDeg: 8, isMorning: false, azimuthPct: 78 },
  day: { elevationDeg: 48, isMorning: true, azimuthPct: 50 },
  dusk: { elevationDeg: -4, isMorning: false, azimuthPct: 86 },
};

const NIGHT_PALETTE: SkyPalette = {
  zenith: [5, 7, 12], // #05070c
  mid: [9, 14, 24], // #090e18
  horizon: [17, 26, 43], // #111a2b
};

const TWILIGHT_PALETTE: SkyPalette = {
  zenith: [13, 24, 46], // #0d182e
  mid: [30, 49, 82], // #1e3152
  horizon: [84, 80, 106], // #54506a
};

// True Rayleigh/Mie scattering: crisp cobalt zenith -> pale ivory -> peach-amber horizon
const GOLDEN_PALETTE: SkyPalette = {
  zenith: [47, 90, 150], // #2f5a96
  mid: [232, 225, 213], // #e8e1d5
  horizon: [244, 162, 97], // #f4a261
};

const DAY_PALETTE: SkyPalette = {
  zenith: [223, 233, 251], // #dfe9fb
  mid: [238, 244, 253], // #eef4fd
  horizon: [247, 249, 252], // #f7f9fc
};

const OVERCAST_DAY: Rgb = [148, 160, 176];
const OVERCAST_NIGHT: Rgb = [22, 29, 40];

/** Type guard for valid {@link SolarPhase} values. */
export function isSolarPhase(value: string | null): value is SolarPhase {
  return value !== null && SOLAR_PHASES.has(value);
}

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
  if (
    !Number.isFinite(hours) ||
    !Number.isFinite(minutes) ||
    !Number.isFinite(seconds)
  ) {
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

/**
 * Computes continuous solar geometry, sky weights, theme, and atmospheric palette
 * from the local clock, Open-Meteo sunrise/sunset, cloud cover, and optional overrides.
 */
export function computeSolarSample(
  options: {
    now?: Date;
    sunriseIso?: string | null;
    sunsetIso?: string | null;
    cloudCover?: number;
    atmosphereState?: AtmosphereState | null;
    overridePhase?: SolarPhase | null;
    timelapseProgress?: number | null;
  } = {},
): SolarSample {
  const {
    now = new Date(),
    sunriseIso,
    sunsetIso,
    cloudCover,
    atmosphereState = null,
    overridePhase = null,
    timelapseProgress = null,
  } = options;

  let sunriseHour = parseIsoHour(sunriseIso, DEFAULT_SUNRISE_HOUR);
  let sunsetHour = parseIsoHour(sunsetIso, DEFAULT_SUNSET_HOUR);
  if (sunsetHour - sunriseHour < 4) {
    sunriseHour = DEFAULT_SUNRISE_HOUR;
    sunsetHour = DEFAULT_SUNSET_HOUR;
  }

  let elevationDeg: number;
  let azimuthPct: number;
  let isMorning: boolean;

  if (overridePhase) {
    const preset = OVERRIDE_PRESETS[overridePhase];
    elevationDeg = preset.elevationDeg;
    azimuthPct = preset.azimuthPct;
    isMorning = preset.isMorning;
  } else {
    const hourOfDay =
      typeof timelapseProgress === "number" && Number.isFinite(timelapseProgress)
        ? (((timelapseProgress % 1) + 1) % 1) * 24
        : now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;

    const solarNoon = (sunriseHour + sunsetHour) / 2;
    isMorning = hourOfDay < solarNoon;

    if (hourOfDay >= sunriseHour && hourOfDay <= sunsetHour) {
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
  }

  elevationDeg = clamp(elevationDeg, -18, 65);
  azimuthPct = clamp(azimuthPct, 10, 90);
  const sunYPct = clamp(88 - 76 * ((elevationDeg + 18) / 83), 12, 88);

  const phase = overridePhase ?? derivePhase(elevationDeg, isMorning);
  const isSevereStorm = atmosphereState === "rain" && elevationDeg < 5;
  const theme: "dark" | "light" =
    elevationDeg < -2 || isSevereStorm ? "dark" : "light";

  // Smoothly overlapping weight curves across elevationDeg in [-18, +65]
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

  const baseCloud = clamp((cloudCover ?? 0) / 100, 0, 1);
  const weatherFloor =
    atmosphereState === "rain" ? 0.65 : atmosphereState === "snow" ? 0.45 : 0;
  const cloudAttenuation = clamp(Math.max(baseCloud, weatherFloor), 0, 1);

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
