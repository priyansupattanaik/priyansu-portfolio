import type { AtmosphereState, Hemisphere, OccasionId, Season } from "./atmosphere";

export type Occasion = { id: OccasionId; label: string; tickerPhrase: string | null };

export function resolveSeason(date: Date, hemisphere: Hemisphere): Season {
  const day = (date.getMonth() + 1) * 100 + date.getDate();
  const north: Season = day >= 1221 || day < 320 ? "winter"
    : day < 621 ? "spring" : day < 922 ? "summer" : "autumn";
  if (hemisphere === "north") return north;
  const opposite: Record<Season, Season> = {
    winter: "summer", spring: "autumn", summer: "winter", autumn: "spring",
  };
  return opposite[north];
}

const movable: readonly [OccasionId, string, string, string, string][] = [
  ["lunar-new-year", "Lunar New Year", "LUNAR NEW YEAR", "2026-02-16", "2026-02-19"],
  ["lunar-new-year", "Lunar New Year", "LUNAR NEW YEAR", "2027-02-05", "2027-02-08"],
  ["lunar-new-year", "Lunar New Year", "LUNAR NEW YEAR", "2028-01-25", "2028-01-28"],
  ["eid", "Eid", "EID MUBARAK", "2026-03-19", "2026-03-22"],
  ["eid", "Eid", "EID MUBARAK", "2027-03-08", "2027-03-11"],
  ["eid", "Eid", "EID MUBARAK", "2028-02-25", "2028-02-28"],
  ["holi", "Holi", "HAPPY HOLI", "2026-03-03", "2026-03-04"],
  ["holi", "Holi", "HAPPY HOLI", "2027-03-21", "2027-03-23"],
  ["holi", "Holi", "HAPPY HOLI", "2028-03-10", "2028-03-12"],
  ["diwali", "Diwali", "HAPPY DIWALI", "2026-11-06", "2026-11-10"],
  ["diwali", "Diwali", "HAPPY DIWALI", "2027-10-27", "2027-10-31"],
  ["diwali", "Diwali", "HAPPY DIWALI", "2028-10-15", "2028-10-19"],
];

export function resolveOccasion(date: Date, country: string | null): Occasion | null {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  if ((month === 12 && day === 31) || (month === 1 && day <= 2)) {
    const year = date.getFullYear() + (month === 12 ? 1 : 0);
    return { id: "new-year", label: "New Year", tickerPhrase: `WELCOME ${year}` };
  }
  if (country === "IN" && month === 1 && day === 26)
    return { id: "republic-day", label: "Republic Day", tickerPhrase: "REPUBLIC DAY" };
  if (country === "IN" && month === 8 && day === 15)
    return { id: "independence-day", label: "Independence Day", tickerPhrase: "INDEPENDENCE DAY" };
  if (month === 12 && day >= 24 && day <= 26)
    return { id: "christmas", label: "Christmas", tickerPhrase: "SEASON'S GREETINGS" };
  const iso = `${date.getFullYear()}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  for (const [id, label, tickerPhrase, start, end] of movable) {
    if (iso >= start && iso <= end) return { id, label, tickerPhrase };
  }
  if (month === 10 && day >= 30)
    return { id: "halloween", label: "Halloween", tickerPhrase: null };
  return null;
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

export function occasionPreview(id: OccasionId, date: Date): Occasion {
  const entry = movable.find(([key]) => key === id);
  if (entry) return { id, label: entry[1], tickerPhrase: entry[2] };
  const fixed: Record<Exclude<OccasionId, "lunar-new-year" | "eid" | "holi" | "diwali">, Omit<Occasion, "id">> = {
    "new-year": { label: "New Year", tickerPhrase: `WELCOME ${date.getFullYear() + (date.getMonth() >= 6 ? 1 : 0)}` },
    "republic-day": { label: "Republic Day", tickerPhrase: "REPUBLIC DAY" },
    "independence-day": { label: "Independence Day", tickerPhrase: "INDEPENDENCE DAY" },
    halloween: { label: "Halloween", tickerPhrase: null },
    christmas: { label: "Christmas", tickerPhrase: "SEASON'S GREETINGS" },
  };
  const key = id as keyof typeof fixed;
  return { id, ...fixed[key] };
}
