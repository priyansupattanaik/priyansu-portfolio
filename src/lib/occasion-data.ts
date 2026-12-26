type OccasionDefinition = {
  label: string;
  fixed?: string;
  windows?: readonly string[];
  rule?: "easter" | "good-friday" | "mothers" | "fathers" | "thanksgiving";
  countries?: readonly string[];
  featured?: readonly string[];
};

// Windows use local civil dates. Lunar observances can vary by region and moon sighting.
// Indian dates for 2026–2028 follow the calendar references in docs/atmosphere.md.
export const OCCASIONS = {
  "new-year": { label: "New Year", featured: ["12-31", "01-01"], windows: ["12-31", "01-01..01-02"] },
  "republic-day": { label: "Republic Day", fixed: "01-26", countries: ["IN"] },
  "independence-day": { label: "Independence Day", fixed: "08-15", countries: ["IN"] },
  "makar-sankranti": { label: "Makar Sankranti", windows: ["2026-01-14", "2027-01-14", "2028-01-15"] },
  pongal: { label: "Pongal", windows: ["2026-01-14..2026-01-17", "2027-01-15..2027-01-18", "2028-01-15..2028-01-18"] },
  "vasant-panchami": { label: "Vasant Panchami", windows: ["2026-01-23", "2027-02-11", "2028-01-31"] },
  "lunar-new-year": { label: "Lunar New Year", featured: ["2027-02-06", "2028-01-26"], windows: ["2026-02-16..2026-02-19", "2027-02-05..2027-02-08", "2028-01-25..2028-01-28"] },
  valentine: { label: "Valentine’s Day", fixed: "02-14" },
  "maha-shivaratri": { label: "Maha Shivaratri", windows: ["2026-02-15", "2027-03-06", "2028-02-23"] },
  ramadan: { label: "Ramadan", windows: ["2026-02-19..2026-03-18", "2027-02-09..2027-03-07", "2028-01-29..2028-02-24"] },
  holi: { label: "Holi", featured: ["2026-03-04", "2027-03-22", "2028-03-11"], windows: ["2026-03-03..2026-03-04", "2027-03-21..2027-03-23", "2028-03-10..2028-03-12"] },
  eid: { label: "Eid al-Fitr", windows: ["2026-03-19..2026-03-22", "2027-03-08..2027-03-11", "2028-02-25..2028-02-28"] },
  "eid-al-adha": { label: "Eid al-Adha", windows: ["2026-05-28", "2027-05-17", "2028-05-06"] },
  "st-patricks-day": { label: "St Patrick’s Day", fixed: "03-17" },
  "ugadi": { label: "Ugadi / Gudi Padwa", windows: ["2026-03-19", "2027-04-07", "2028-03-27"] },
  "rama-navami": { label: "Rama Navami", windows: ["2026-03-26", "2027-04-15", "2028-04-03"] },
  "mahavir-jayanti": { label: "Mahavir Jayanti", windows: ["2026-03-31", "2027-04-19", "2028-04-07"] },
  "good-friday": { label: "Good Friday", rule: "good-friday" },
  easter: { label: "Easter", rule: "easter" },
  vaisakhi: { label: "Vaisakhi", fixed: "04-14" },
  vishu: { label: "Vishu", windows: ["2026-04-14", "2027-04-15", "2028-04-14"] },
  bihu: { label: "Rongali Bihu", fixed: "04-15" },
  "earth-day": { label: "Earth Day", fixed: "04-22" },
  "buddha-purnima": { label: "Buddha Purnima", windows: ["2026-05-01", "2027-05-20"] },
  "mothers-day": { label: "Mother’s Day", rule: "mothers" },
  "fathers-day": { label: "Father’s Day", rule: "fathers" },
  "rath-yatra": { label: "Rath Yatra", windows: ["2026-07-16", "2027-07-05", "2028-06-24"] },
  onam: { label: "Onam", windows: ["2026-08-26", "2027-09-12", "2028-09-01"] },
  "raksha-bandhan": { label: "Raksha Bandhan", windows: ["2026-08-28", "2027-08-17", "2028-08-05"] },
  janmashtami: { label: "Janmashtami", windows: ["2026-09-04", "2027-08-25", "2028-08-13"] },
  "ganesh-chaturthi": { label: "Ganesh Chaturthi", windows: ["2026-09-14", "2027-09-04", "2028-08-23"] },
  navratri: { label: "Navratri", windows: ["2026-10-11..2026-10-19", "2027-09-30..2027-10-08", "2028-09-19..2028-09-26"] },
  dussehra: { label: "Dussehra", windows: ["2026-10-20", "2027-10-09", "2028-09-27"] },
  diwali: { label: "Diwali", featured: ["2026-11-08", "2027-10-29", "2028-10-17"], windows: ["2026-11-06..2026-11-10", "2027-10-27..2027-10-31", "2028-10-15..2028-10-19"] },
  halloween: { label: "Halloween", featured: ["10-31"], windows: ["10-30..10-31"] },
  "guru-nanak-jayanti": { label: "Guru Nanak Jayanti", windows: ["2026-11-24", "2027-11-14", "2028-11-14"] },
  thanksgiving: { label: "Thanksgiving", rule: "thanksgiving", countries: ["US"] },
  hanukkah: { label: "Hanukkah", windows: ["2026-12-05..2026-12-12", "2027-12-25..2028-01-01", "2028-12-13..2028-12-20"] },
  christmas: { label: "Christmas", featured: ["12-25"], windows: ["12-24..12-26"] },
} as const satisfies Record<string, OccasionDefinition>;

export type OccasionId = keyof typeof OCCASIONS;
export type { OccasionDefinition };
