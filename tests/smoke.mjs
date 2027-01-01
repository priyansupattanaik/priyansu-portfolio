import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (path) => readFileSync(resolve(root, path), "utf8");

let count = 0;
function check(name, fn) {
  fn();
  count += 1;
  console.log(`ok ${count} - ${name}`);
}

const CONTENT_FILES = ["src/content/profile.ts", "src/content/projects.ts", "src/content/socials.ts"];
const PLACEHOLDER_WORDS = /TODO|FIXME|lorem ipsum|placeholder|example\.com|changeme|your-name|xxx+/i;

for (const file of CONTENT_FILES) {
  const source = read(file);

  check(`${file} has no empty string fields`, () => {
    assert.doesNotMatch(source, /:\s*""/, "found an empty string value");
  });

  check(`${file} has no placeholder text`, () => {
    assert.doesNotMatch(source, PLACEHOLDER_WORDS, "found placeholder copy");
  });

  check(`${file} has no broken link values`, () => {
    const links = [...source.matchAll(/(?:href|url|live|verifyUrl|github|projectUrl)\s*:\s*"([^"]*)"/g)];
    for (const [, value] of links) {
      assert.ok(value.trim().length > 0, "link value is empty");
      assert.match(value, /^(https:\/\/|mailto:|mailto\?|\/[^/\s])/i, `link value is not a valid target: ${value}`);
    }
  });
}

check("projects keep all five real names", () => {
  const projects = read("src/content/projects.ts");
  for (const name of ["Career Copilot", "Vision Guard AI", "AegisNode", "Prompt LAB", "Stockwise"]) {
    assert.ok(projects.includes(`name: "${name}"`), `missing project: ${name}`);
  }
});

check("every project repo link is a valid GitHub URL", () => {
  const projects = read("src/content/projects.ts");
  const repos = [...projects.matchAll(/repo:\s*"([^"]*)"/g)];
  assert.ok(repos.length === 5, `expected 5 repo links, found ${repos.length}`);
  for (const [, value] of repos) {
    assert.match(value, /^https:\/\/github\.com\/priyansupattanaik\/[\w-]+$/i, `invalid repo URL: ${value}`);
  }
});

check("profile keeps the real contact details", () => {
  const profile = read("src/content/profile.ts");
  assert.ok(profile.includes('email: "priyansupattanaikwork@gmail.com"'));
  assert.ok(profile.includes('image: "/priyansu.webp"'));
  assert.ok(profile.includes('date: "JAN 2027"'));
});

const solarSource = stripTypeScriptTypes(read("src/lib/solar.ts"), { mode: "strip" });
const solar = await import(`data:text/javascript;base64,${Buffer.from(solarSource).toString("base64")}`);

check("solar sample returns a valid theme", () => {
  const sample = solar.computeSolarSample({ now: new Date("2027-01-01T12:00:00") });
  assert.ok(sample.theme === "light" || sample.theme === "dark");
  assert.ok(sample.phase);
});

check("manual Light override returns a light sample", () => {
  const base = solar.computeSolarSample({ now: new Date("2027-01-01T23:00:00") });
  const result = solar.applyThemePreference(base, "light");
  assert.equal(result.theme, "light");
  assert.equal(result.phase, "day");
});

check("manual Dark override returns a dark sample", () => {
  const base = solar.computeSolarSample({ now: new Date("2027-01-01T12:00:00") });
  const result = solar.applyThemePreference(base, "dark");
  assert.equal(result.theme, "dark");
  assert.equal(result.phase, "night");
});

check("solar preference keeps the automatic sample", () => {
  const base = solar.computeSolarSample({ now: new Date("2027-01-01T12:00:00") });
  assert.equal(solar.applyThemePreference(base, "solar"), base);
});

check("theme preference normalizes unknown values to solar", () => {
  assert.equal(solar.normalizeThemePreference("light"), "light");
  assert.equal(solar.normalizeThemePreference("dark"), "dark");
  assert.equal(solar.normalizeThemePreference("solar"), "solar");
  assert.equal(solar.normalizeThemePreference("neon"), "solar");
  assert.equal(solar.normalizeThemePreference(null), "solar");
});

check("theme preference key is stable", () => {
  assert.equal(solar.THEME_PREF_KEY, "theme-override");
});

console.log(`\n${count} checks passed`);
