import type { AtmosphereState, Hemisphere, OccasionId, Season } from "./atmosphere";
import { OCCASIONS, type OccasionDefinition } from "./occasion-data";

export type Occasion = { id: OccasionId; label: string; tickerPhrase: string | null };

export function resolveSeason(date: Date, hemisphere: Hemisphere): Season {
  const day = (date.getMonth() + 1) * 100 + date.getDate();
  // Meteorological seasons use fixed month boundaries in each hemisphere.
  const north: Season = day >= 1201 || day < 301 ? "winter"
    : day < 601 ? "spring" : day < 901 ? "summer" : "autumn";
  if (hemisphere === "north") return north;
  const opposite: Record<Season, Season> = {
    winter: "summer", spring: "autumn", summer: "winter", autumn: "spring",
  };
  return opposite[north];
}

function localDate(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

// Gregorian Easter, using the Anonymous Gregorian algorithm.
function easter(year: number) {
  const a = year % 19, b = Math.floor(year / 100), c = year % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return new Date(year, Math.floor(n / 31) - 1, n % 31 + 1, 12);
}

function ruleDate(rule: NonNullable<OccasionDefinition["rule"]>, year: number) {
  if (rule === "easter" || rule === "good-friday") {
    const date = easter(year);
    if (rule === "good-friday") date.setDate(date.getDate() - 2);
    return localDate(date);
  }
  const [month, weekday, occurrence] = rule === "mothers" ? [4, 0, 2]
    : rule === "fathers" ? [5, 0, 3] : [10, 4, 4];
  const first = new Date(year, month, 1, 12);
  return localDate(new Date(year, month, 1 + (weekday - first.getDay() + 7) % 7 + (occurrence - 1) * 7, 12));
}

function inWindow(window: string, iso: string) {
  const [start, end = start] = window.split("..");
  if (start.length === 5) return iso.slice(5) >= start && iso.slice(5) <= end;
  return iso >= start && iso <= end;
}

export function resolveOccasions(date: Date, country: string | null): Occasion[] {
  const iso = localDate(date);
  const matches: Occasion[] = [];
  for (const [id, entry] of Object.entries(OCCASIONS) as [OccasionId, OccasionDefinition][]) {
    if (entry.countries && (!country || !entry.countries.includes(country))) continue;
    const active = (entry.fixed && iso.slice(5) === entry.fixed)
      || entry.windows?.some((window) => inWindow(window, iso))
      || (entry.rule && ruleDate(entry.rule, date.getFullYear()) === iso);
    if (active) matches.push(occasionPreview(id, date));
  }
  // Prefer the main celebration day over a surrounding multi-day window.
  function priority(id: OccasionId) {
    const entry: OccasionDefinition = OCCASIONS[id];
    if (entry.featured?.some((day) => day === iso || day === iso.slice(5))) return 0;
    if (entry.fixed || entry.rule) return 1;
    return id === "ramadan" ? 3 : 2;
  }
  return matches.sort((a, b) => priority(a.id) - priority(b.id));
}

export function resolveOccasion(date: Date, country: string | null): Occasion | null {
  return resolveOccasions(date, country)[0] ?? null;
}

export function occasionPreview(id: OccasionId, date: Date): Occasion {
  const label = OCCASIONS[id].label;
  const tickerPhrase = id === "halloween" ? null : id === "new-year"
    ? `WELCOME ${date.getFullYear() + (date.getMonth() >= 6 ? 1 : 0)}` : label.toUpperCase();
  return { id, label, tickerPhrase };
}

export function computeSnowMeltFactor(
  season: Season, dayWeight: number, temperatureC: number | null, weatherState: AtmosphereState | null,
): number {
  if (season !== "winter" || weatherState === "rain") return 0;
  const daylight = Math.max(0, Math.min(1, Number.isFinite(dayWeight) ? dayWeight : 0));
  const solar = Math.max(0, (daylight - 0.2) / 0.8);
  if (temperatureC === null || !Number.isFinite(temperatureC)) return solar;
  if (temperatureC <= -2) return Math.min(0.15, solar);
  if (temperatureC >= 4) return solar;
  return solar * (0.15 + 0.85 * (temperatureC + 2) / 6);
}
