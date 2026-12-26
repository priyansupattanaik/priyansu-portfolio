export type AtmosphereState = "sun" | "rain" | "snow" | "night";
export type Season = "winter" | "spring" | "summer" | "autumn";
export type Hemisphere = "north" | "south";
export type OccasionId = "new-year" | "republic-day" | "lunar-new-year" | "eid" | "holi" | "independence-day" | "diwali" | "halloween" | "christmas";

export type AtmospherePayload = {
  state: AtmosphereState | null;
  temperatureC: number | null;
  hemisphere: Hemisphere;
  country: string | null;
  isDay?: boolean;
  cloudCover?: number;
  sunrise?: string | null;
  sunset?: string | null;
  utcOffsetSeconds?: number | null;
  source: "live" | "fallback";
};

const ATMOSPHERE_STATES: ReadonlySet<string> = new Set<AtmosphereState>(["sun", "rain", "snow", "night"]);
const SEASONS: ReadonlySet<string> = new Set<Season>(["winter", "spring", "summer", "autumn"]);
const OCCASIONS: ReadonlySet<string> = new Set<OccasionId>([
  "new-year", "republic-day", "lunar-new-year", "eid", "holi", "independence-day",
  "diwali", "halloween", "christmas",
]);
const SNOW_WMO_CODES = new Set([71, 73, 75, 77, 85, 86]);
const RAIN_WMO_CODES = new Set([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 99]);

export function isAtmosphereState(value: string | null): value is AtmosphereState {
  return value !== null && ATMOSPHERE_STATES.has(value);
}

export function isSeason(value: string | null): value is Season {
  return value !== null && SEASONS.has(value);
}

export function isOccasionId(value: string | null): value is OccasionId {
  return value !== null && OCCASIONS.has(value);
}

export function mapWmoToAtmosphere(code: number, isDay: boolean): AtmosphereState {
  if (SNOW_WMO_CODES.has(code)) return "snow";
  if (RAIN_WMO_CODES.has(code)) return "rain";
  return isDay ? "sun" : "night";
}

export function fallbackAtmosphere(date = new Date()): AtmosphereState {
  const hour = date.getHours();
  return hour >= 6 && hour < 19 ? "sun" : "night";
}
