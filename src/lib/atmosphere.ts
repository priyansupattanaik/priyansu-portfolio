export type SolarTiming = {
  sunrise: string | null;
  sunset: string | null;
  cloudCover: number | null;
  utcOffsetSeconds: number | null;
  source: "live" | "fallback";
};

export const FALLBACK_SOLAR_TIMING: SolarTiming = {
  sunrise: null,
  sunset: null,
  cloudCover: null,
  utcOffsetSeconds: null,
  source: "fallback",
};

export function parseSolarTiming(data: unknown): SolarTiming | null {
  if (typeof data !== "object" || data === null) return null;
  const raw = data as Record<string, unknown>;
  const cloudCover =
    typeof raw.cloudCover === "number" && Number.isFinite(raw.cloudCover)
      ? Math.max(0, Math.min(100, raw.cloudCover))
      : null;
  const utcOffsetSeconds =
    typeof raw.utcOffsetSeconds === "number" && Number.isFinite(raw.utcOffsetSeconds)
      ? raw.utcOffsetSeconds
      : null;
  return {
    sunrise: typeof raw.sunrise === "string" ? raw.sunrise : null,
    sunset: typeof raw.sunset === "string" ? raw.sunset : null,
    cloudCover,
    utcOffsetSeconds,
    source: raw.source === "live" ? "live" : "fallback",
  };
}
