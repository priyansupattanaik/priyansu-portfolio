export type AtmosphereState = "sun" | "rain" | "snow" | "night";

export type AtmospherePayload = {
  state: AtmosphereState | null;
  isDay?: boolean;
  cloudCover?: number;
  sunrise?: string | null;
  sunset?: string | null;
  utcOffsetSeconds?: number | null;
  source: "live" | "fallback";
};

const ATMOSPHERE_STATES: ReadonlySet<string> = new Set<AtmosphereState>([
  "sun",
  "rain",
  "snow",
  "night",
]);

const SNOW_WMO_CODES = new Set([71, 73, 75, 77, 85, 86]);

const RAIN_WMO_CODES = new Set([
  51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 99,
]);

/** Type guard for valid {@link AtmosphereState} values. */
export function isAtmosphereState(value: string | null): value is AtmosphereState {
  return value !== null && ATMOSPHERE_STATES.has(value);
}

/** Maps a WMO weather code and day/night flag to an {@link AtmosphereState}. */
export function mapWmoToAtmosphere(code: number, isDay: boolean): AtmosphereState {
  if (SNOW_WMO_CODES.has(code)) return "snow";
  if (RAIN_WMO_CODES.has(code)) return "rain";
  return isDay ? "sun" : "night";
}

/** Returns a time-of-day fallback atmosphere when live weather is unavailable. */
export function fallbackAtmosphere(date = new Date()): AtmosphereState {
  const hour = date.getHours();
  return hour >= 6 && hour < 19 ? "sun" : "night";
}
