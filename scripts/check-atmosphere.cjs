/* Inspect the same calendar functions used by the site without changing its clock. */
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const ts = require("typescript");
const root = path.resolve(__dirname, "..");
const cache = new Map();

function load(relative) {
  const filename = path.resolve(root, relative + ".ts");
  if (cache.has(filename)) return cache.get(filename).exports;
  const loaded = { exports: {} };
  cache.set(filename, loaded);
  const source = fs.readFileSync(filename, "utf8");
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
    fileName: filename,
  }).outputText;
  const localRequire = (name) => {
    if (name.startsWith(".")) return load(path.relative(root, path.resolve(path.dirname(filename), name)));
    return require(name);
  };
  new Function("require", "module", "exports", compiled)(localRequire, loaded, loaded.exports);
  return loaded.exports;
}

const year = Number(process.argv[2] ?? new Date().getFullYear());
const country = (process.argv[3] ?? "IN").toUpperCase();
const hemisphere = process.argv[4] ?? "north";
if (!Number.isInteger(year) || year < 1900 || year > 9999 ||
    !/^[A-Z]{2}$/.test(country) || !["north", "south"].includes(hemisphere)) {
  console.error("Usage: npm run check:atmosphere -- YEAR COUNTRY_CODE north|south");
  process.exit(1);
}
const { resolveSeason, resolveOccasions } = load("src/lib/calendar");
const { OCCASIONS } = load("src/lib/occasion-data");
const date = (y, m, d) => new Date(y, m - 1, d, 12);
const iso = (d) => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");

assert.equal(resolveSeason(date(2027, 2, 28), "north"), "winter");
assert.equal(resolveSeason(date(2027, 3, 1), "north"), "spring");
assert.equal(resolveSeason(date(2027, 6, 1), "north"), "summer");
assert.equal(resolveSeason(date(2027, 9, 1), "north"), "autumn");
assert.equal(resolveSeason(date(2027, 12, 1), "north"), "winter");
assert.equal(resolveSeason(date(2027, 6, 1), "south"), "winter");
assert.equal(resolveOccasions(date(2027, 10, 31), country)[0]?.id, "halloween");
assert.equal(resolveOccasions(date(2027, 12, 25), country)[0]?.id, "christmas");
for (const [y, month, day] of [[2026, 4, 5], [2027, 3, 28], [2028, 4, 16]]) {
  assert(resolveOccasions(date(y, month, day), country).some((o) => o.id === "easter"));
}
for (const [y, month, day] of [[2026, 3, 4], [2027, 3, 22], [2028, 3, 11]]) {
  assert(resolveOccasions(date(y, month, day), country).some((o) => o.id === "holi"));
}

const dates = new Map();
const seasons = [];
const overlaps = [];
let previous = "";
for (const day = date(year, 1, 1); day.getFullYear() === year; day.setDate(day.getDate() + 1)) {
  const season = resolveSeason(day, hemisphere);
  if (season !== previous) {
    seasons.push(iso(day) + "  " + season);
    previous = season;
  }
  const matches = resolveOccasions(day, country);
  for (const occasion of matches) {
    if (!dates.has(occasion.id)) dates.set(occasion.id, []);
    dates.get(occasion.id).push(iso(day));
  }
  if (matches.length > 1) overlaps.push(iso(day) + "  " + matches.map((o) => o.id).join(", ") + " (shown: " + matches[0].id + ")");
}
function ranges(days) {
  const result = [];
  let start = days[0], end = start;
  for (const day of days.slice(1)) {
    const next = new Date(end + "T12:00:00");
    next.setDate(next.getDate() + 1);
    if (iso(next) === day) end = day;
    else { result.push(start === end ? start : start + ".." + end); start = end = day; }
  }
  result.push(start === end ? start : start + ".." + end);
  return result.join(", ");
}
console.log("Calendar: " + year + " / " + country + " / " + hemisphere);
console.log("\nSeason transitions (fixed civil dates):\n" + seasons.join("\n"));
console.log("\nOccasions (including overlapping matches):");
for (const [id, entry] of Object.entries(OCCASIONS)) {
  const reason = entry.countries && !entry.countries.includes(country) ? "country excluded" : "no dates in this year";
  console.log(id.padEnd(22) + (dates.has(id) ? ranges(dates.get(id)) : "— " + reason));
}
console.log("\nOverlaps:\n" + (overlaps.join("\n") || "None"));
console.log("\nCalendar smoke assertions passed. Compare dates with local holiday calendars independently.");
