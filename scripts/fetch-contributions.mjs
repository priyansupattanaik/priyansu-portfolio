import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outFile = path.join(root, "src", "data", "contributions.json");
const api = "https://github-contributions-api.jogruber.de/v4/priyansupattanaik?y=last";
const htmlUrl = "https://github.com/users/priyansupattanaik/contributions";

const empty = { total: 0, days: [] };

function validDay(day) {
  return (
    day &&
    typeof day.date === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(day.date) &&
    Number.isInteger(day.count) &&
    day.count >= 0 &&
    Number.isInteger(day.level) &&
    day.level >= 0 &&
    day.level <= 4
  );
}

function normalize(total, days) {
  if (!Number.isInteger(total) || total < 0 || !Array.isArray(days) || !days.every(validDay)) return null;
  return { total, days };
}

function fromApi(payload) {
  const days = Array.isArray(payload?.contributions)
    ? payload.contributions
    : Array.isArray(payload?.days)
      ? payload.days
      : null;
  let total = payload?.total;
  if (total && typeof total === "object") {
    total = Number.isInteger(total.lastYear) ? total.lastYear : null;
  }
  if (!Number.isInteger(total) && Array.isArray(days)) {
    total = days.reduce((sum, day) => sum + (Number.isInteger(day.count) ? day.count : 0), 0);
  }
  return normalize(total, days);
}

function fromHtml(text) {
  const days = [];
  const cell = /<td[^>]*data-date="(\d{4}-\d{2}-\d{2})"[^>]*data-level="([0-4])"[^>]*>/g;
  let match = cell.exec(text);
  while (match) {
    const countMatch = text.slice(match.index, match.index + 400).match(/(\d+)\s+contribution/);
    days.push({
      date: match[1],
      count: countMatch ? Number(countMatch[1]) : 0,
      level: Number(match[2]),
    });
    match = cell.exec(text);
  }
  const totalMatch = text.match(/([\d,]+)\s+contributions?\s+in the last year/i);
  const total = totalMatch ? Number(totalMatch[1].replaceAll(",", "")) : days.reduce((sum, day) => sum + day.count, 0);
  return normalize(total, days);
}

async function loadExisting() {
  try {
    return JSON.parse(await readFile(outFile, "utf8"));
  } catch {
    return null;
  }
}

async function save(data) {
  await mkdir(path.dirname(outFile), { recursive: true });
  await writeFile(outFile, `${JSON.stringify(data)}\n`);
}

async function main() {
  try {
    const response = await fetch(api);
    if (response.ok) {
      const normalized = fromApi(await response.json());
      if (normalized && normalized.days.length > 0) {
        await save(normalized);
        console.log(`contributions ${normalized.total} ${normalized.days.length}`);
        return;
      }
    }
  } catch {
    // Fall through to the HTML source.
  }

  try {
    const response = await fetch(htmlUrl, {
      headers: { "User-Agent": "priyansu-portfolio-contributions" },
    });
    if (response.ok) {
      const normalized = fromHtml(await response.text());
      if (normalized && normalized.days.length > 0) {
        await save(normalized);
        console.log(`contributions-html ${normalized.total} ${normalized.days.length}`);
        return;
      }
    }
  } catch {
    // Keep the file already on disk.
  }

  const existing = await loadExisting();
  if (existing) {
    console.log("contributions kept existing file");
    return;
  }
  await save(empty);
  console.log("contributions empty");
}

main();
