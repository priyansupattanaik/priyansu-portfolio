import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import { chromium } from "playwright";

const root = process.cwd();
const base = process.env.AUDIT_URL || "http://127.0.0.1:3492";
const widths = [320, 375, 390, 768, 1024, 1280, 1440, 1920];
const fails = [];
const notes = [];
let spawnedServer = null;

async function ensureServer() {
  if (process.env.AUDIT_URL) return;
  const isUp = await new Promise((resolve) => {
    const s = net.createConnection({ port: 3492, host: "127.0.0.1" }, () => {
      s.end();
      resolve(true);
    });
    s.on("error", () => resolve(false));
  });
  if (isUp) return;
  console.log("Starting audit server on port 3492...");
  spawnedServer = spawn("node", ["node_modules/next/dist/bin/next", "start", "-p", "3492"], {
    stdio: "ignore",
    detached: false,
  });
  for (let i = 0; i < 40; i++) {
    await new Promise((r) => setTimeout(r, 250));
    const up = await new Promise((resolve) => {
      const s = net.createConnection({ port: 3492, host: "127.0.0.1" }, () => {
        s.end();
        resolve(true);
      });
      s.on("error", () => resolve(false));
    });
    if (up) {
      console.log("Audit server ready on port 3492");
      return;
    }
  }
}

function fail(message) {
  fails.push(message);
  console.error(`FAIL ${message}`);
}

function ok(message) {
  console.log(`OK ${message}`);
}

function walk(dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const name of fs.readdirSync(dir)) {
    if (name === "node_modules" || name === ".next") continue;
    const full = path.join(dir, name);
    if (fs.statSync(full).isDirectory()) walk(full, acc);
    else acc.push(full);
  }
  return acc;
}

// 1. Dependency check: no new runtime dependency
const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
const allowedDeps = new Set(["motion", "next", "react", "react-dom"]);
for (const dep of Object.keys(pkg.dependencies || {})) {
  if (!allowedDeps.has(dep)) fail(`unexpected runtime dependency: ${dep}`);
}
ok("dependencies");

// 2. Foundation checks: tokens.css, safe areas, rem tokens, no px heights
const tokensCss = fs.readFileSync(path.join(root, "src", "styles", "tokens.css"), "utf8");
const globalsCss = fs.readFileSync(path.join(root, "src", "styles", "globals.css"), "utf8");

// Safe-area variables defined once and used
const safeVars = ["--safe-top", "--safe-right", "--safe-bottom", "--safe-left"];
for (const sv of safeVars) {
  const defs = (tokensCss.match(new RegExp(`${sv}\\s*:`, "g")) || []).length;
  if (defs !== 1) fail(`safe-area token ${sv} defined ${defs} times in tokens.css (must be 1)`);
}
if (!globalsCss.includes("--safe-top")) fail("--safe-top not used in globals.css");
if (!globalsCss.includes("--safe-bottom")) fail("--safe-bottom not used in globals.css");
if (!globalsCss.includes("--safe-left") || !globalsCss.includes("--safe-right")) fail("safe-area side insets not used in globals.css");
ok("safe-areas");

// Rem tokens check
const expectedSpacing = {
  "--space-4": "0.25rem",
  "--space-8": "0.5rem",
  "--space-12": "0.75rem",
  "--space-16": "1rem",
  "--space-20": "1.25rem",
  "--space-24": "1.5rem",
  "--space-32": "2rem",
  "--space-48": "3rem",
  "--space-64": "4rem",
  "--space-96": "6rem",
  "--space-128": "8rem",
};
for (const [token, expected] of Object.entries(expectedSpacing)) {
  const match = tokensCss.match(new RegExp(`${token}\\s*:\\s*([^;]+);`));
  if (!match || match[1].trim() !== expected) {
    fail(`token ${token} expected ${expected}, got ${match ? match[1].trim() : "missing"}`);
  }
}
const textTokens = ["--text-h3", "--text-body", "--text-small", "--text-mono", "--text-num", "--text-badge-role", "--text-ticker", "--text-row"];
for (const tt of textTokens) {
  const match = tokensCss.match(new RegExp(`${tt}\\s*:\\s*([^;]+);`));
  if (!match || !match[1].includes("rem")) {
    fail(`token ${tt} not in rem: ${match ? match[1].trim() : "missing"}`);
  }
}
ok("rem-tokens");

// No fixed px height on cards, rows, header bars, chips, tiles
const fixedHeightSelectors = [
  /\.card\s*\{[^}]*height:\s*\d+px/,
  /\.card-bar\s*\{[^}]*height:\s*\d+px/,
  /\.social-row\s*\{[^}]*height:\s*\d+px/,
  /\.chip\s*\{[^}]*height:\s*\d+px/,
  /\.skill-chip\s*\{[^}]*height:\s*\d+px/,
  /\.skill-tile\s*\{[^}]*height:\s*\d+px/,
  /\.ticket\s*\{[^}]*height:\s*\d+px/,
];
for (const regex of fixedHeightSelectors) {
  if (regex.test(globalsCss)) {
    fail(`CSS has disallowed fixed px height matching ${regex}`);
  }
}
ok("no-fixed-px-heights");

// No 100vh and no 100vw in CSS for layout (except allowed fallback on nav-panel)
const cssLines = globalsCss.split("\n");
cssLines.forEach((line, idx) => {
  if (line.includes("100vw")) {
    fail(`globals.css line ${idx + 1} contains disallowed 100vw`);
  }
  if (line.includes("100vh") && !line.includes("height: 100vh") && !line.includes(".nav-panel")) {
    fail(`globals.css line ${idx + 1} contains disallowed 100vh`);
  }
});
ok("viewport-units-static");

// All hover rules sit inside @media (hover: hover) and (pointer: fine)
const hoverOutside = [];
let insideHoverMedia = false;
for (let i = 0; i < cssLines.length; i++) {
  const line = cssLines[i];
  if (line.includes("@media (hover: hover) and (pointer: fine)")) {
    insideHoverMedia = true;
    continue;
  }
  if (insideHoverMedia && line.startsWith("}")) {
    insideHoverMedia = false;
    continue;
  }
  if (!insideHoverMedia && line.includes(":hover")) {
    hoverOutside.push(`line ${i + 1}: ${line.trim()}`);
  }
}
if (hoverOutside.length) {
  fail(`hover rules outside hover media query: ${hoverOutside.join("; ")}`);
} else {
  ok("hover-media-queries");
}

const allowHex = new Set([
  path.normalize("src/styles/tokens.css"),
  path.normalize("src/app/icon.tsx"),
  path.normalize("src/app/apple-icon.tsx"),
  path.normalize("src/app/opengraph-image.tsx"),
]);
const palette = new Set(["#e9edf3", "#dde3ec", "#ffffff", "#000000", "#0b0d12", "#4a5262", "#5c6474", "#2f4bff", "#a8dcff", "#9ff0d2", "#c9c4ff", "#0f1117", "#eceff4", "#8b93a1", "#12151b"]);
const files = walk(path.join(root, "src")).filter((file) => /\.(css|tsx|ts)$/.test(file));

for (const file of files) {
  const rel = path.normalize(path.relative(root, file));
  const text = fs.readFileSync(file, "utf8");
  if (/linear-gradient|conic-gradient|repeating-linear/.test(text)) fail(`${rel} has a disallowed gradient`);
  if (/box-shadow\s*:[^;]*\d+px[^;]*\d+px[^;]*\d+px/.test(text) || /drop-shadow/.test(text)) fail(`${rel} has a blurred shadow`);
  if (/<canvas|webgl|shader/.test(text)) fail(`${rel} has canvas or shader code`);
  if (!allowHex.has(rel)) {
    const hexes = text.match(/#[0-9a-fA-F]{3,8}/g) || [];
    for (const hex of hexes) {
      if (!palette.has(hex.toLowerCase())) fail(`${rel} color ${hex} is outside the palette`);
    }
  }
  if (/c41212/i.test(text)) {
    fail(`${rel} contains banned warm red #c41212`);
  }
}

// Strict palette whitelist validation for tokens.css
const tokensContent = fs.readFileSync(path.join(root, "src", "styles", "tokens.css"), "utf8");
const tokenHexes = tokensContent.match(/#[0-9a-fA-F]{3,8}/g) || [];
for (const hex of tokenHexes) {
  if (!palette.has(hex.toLowerCase())) {
    fail(`src/styles/tokens.css color ${hex} is outside the allowed palette`);
  }
}
ok("palette-whitelist-and-zero-c41212");

// Shadow layer structure check
if (!globalsCss.includes("isolation: isolate") || !globalsCss.includes(".lift-s")) {
  fail("globals.css missing shadow isolation stacking context or .lift-s definition");
}
for (const file of files) {
  if (!file.endsWith(".tsx")) continue;
  const rel = path.normalize(path.relative(root, file));
  const text = fs.readFileSync(file, "utf8");
  if (text.includes("data-shadow") && !text.includes("lift") && !rel.endsWith("Lift.tsx")) {
    fail(`${rel} contains data-shadow on a non-lift element`);
  }
}
ok("shadow-layer-structure");

// Decorative SVG attributes static check
for (const file of files) {
  if (!file.endsWith(".tsx")) continue;
  const rel = path.normalize(path.relative(root, file));
  const text = fs.readFileSync(file, "utf8");
  if (text.includes("data-decor")) {
    if (!text.includes('aria-hidden="true"') && !text.includes("aria-hidden={'true'}")) {
      fail(`${rel} has decorative SVG missing aria-hidden="true"`);
    }
    if (!text.includes('focusable="false"') && !text.includes("focusable={'false'}")) {
      fail(`${rel} has decorative SVG missing focusable="false"`);
    }
  }
}
ok("decorative-svg-static");


const banned = ["passionate", "leverage", "cutting-edge", "seamless", "robust", "delve", "unlock", "elevate", "revolutionize", "game-changer", "journey", "crafted", "in today's fast-paced world", "not just"];
for (const file of files) {
  if (!file.includes(`${path.sep}content${path.sep}`) || file.endsWith("socials.ts")) continue;
  const text = fs.readFileSync(file, "utf8").toLowerCase();
  for (const word of banned) {
    if (text.includes(word)) fail(`${path.relative(root, file)} contains banned wording: ${word}`);
  }
  if (text.includes("\u2014") || text.includes("!")) fail(`${path.relative(root, file)} contains an em dash or exclamation`);
}

for (const file of files) {
  const rel = path.relative(root, file);
  const text = fs.readFileSync(file, "utf8");
  if (/backdrop-filter/.test(text)) fail(`${rel} uses backdrop-filter`);
  if (/addEventListener\(\s*["'](?:wheel|touchmove)["'][\s\S]{0,80}passive:\s*false/.test(text)) fail(`${rel} adds a non-passive wheel or touchmove listener`);
}

const motionFiles = files.filter((file) => !file.endsWith(`${path.sep}tokens.css`) && !file.endsWith(`${path.sep}config.ts`) && !file.endsWith(`${path.sep}IdBadge.tsx`));
for (const file of motionFiles) {
  const rel = path.relative(root, file);
  const text = fs.readFileSync(file, "utf8");
  if (/cubic-bezier\(/.test(text)) fail(`${rel} has an easing outside tokens`);
  if (/stiffness:\s*\d/.test(text)) fail(`${rel} has a spring number outside the motion config`);
  if (/transition:[^;{}]*(width|height|margin|top|left|box-shadow|filter|background-position)/.test(text)) fail(`${rel} transitions a banned property`);
}
const css = fs.readFileSync(path.join(root, "src", "styles", "globals.css"), "utf8");
if (!css.includes("@media (prefers-reduced-motion: reduce)") || !css.includes("animation: none !important")) fail("reduced motion does not force animations off");
if (!css.includes("@media (scripting: none)")) fail("scripting none does not force visibility");
const motionRoot = fs.readFileSync(path.join(root, "src", "components", "motion", "MotionRoot.tsx"), "utf8");
if (!motionRoot.includes('dataset.motion = "forced"') || !motionRoot.includes("2000") || !motionRoot.includes("3000")) fail("MotionRoot is missing the fail-safe");
if ((motionRoot.match(/addEventListener\(\s*["']scroll["']/g) || []).length !== 1) fail("MotionRoot must own the only scroll listener");
const listeners = files.map((file) => fs.readFileSync(file, "utf8")).join("\n");
if ((listeners.match(/addEventListener\(\s*["']scroll["']/g) || []).length !== 1) fail("more than one scroll listener");
for (const file of files) {
  const rel = path.relative(root, file);
  const text = fs.readFileSync(file, "utf8");
  for (const match of text.match(/z-index:\s*[^;}]+/g) || []) {
    if (match.includes("var(--z-") || match.includes("-1")) continue;
    fail(`${rel} z-index outside the token scale: ${match.trim()}`);
  }
  if (/position:\s*fixed/.test(text) && !rel.endsWith("globals.css")) fail(`${rel} sets position fixed`);
}
if (!css.includes("--z-skip") || !css.includes(".nav-root { position: fixed") && !css.includes(".nav-root{position:fixed")) {
  if (!/\.nav-root\s*\{[^}]*position:\s*fixed/.test(css)) fail("nav is not fixed");
  if (!/\.skip\s*\{[^}]*position:\s*fixed/.test(css)) fail("skip link is not fixed");
}

await ensureServer();
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
const consoleProblems = [];
page.on("console", (msg) => {
  if (msg.type() === "error" || msg.type() === "warning") consoleProblems.push(msg.text());
});
page.on("pageerror", (error) => consoleProblems.push(String(error)));

await page.goto(base, { waitUntil: "networkidle" });
await page.waitForTimeout(400);
fs.mkdirSync("docs/screenshots", { recursive: true });

// Viewport meta and color-scheme checks
const metaChecks = await page.evaluate(() => {
  const vp = document.querySelector('meta[name="viewport"]')?.getAttribute("content") || "";
  const csMeta = document.querySelector('meta[name="color-scheme"]')?.getAttribute("content") || "";
  const rootCs = getComputedStyle(document.documentElement).colorScheme;
  return {
    viewport: vp,
    colorSchemeMeta: csMeta,
    rootColorScheme: rootCs,
  };
});
if (!metaChecks.viewport.includes("width=device-width")) fail("viewport meta missing width=device-width");
if (!metaChecks.viewport.includes("initial-scale=1")) fail("viewport meta missing initial-scale=1");
if (!metaChecks.viewport.includes("viewport-fit=cover")) fail("viewport meta missing viewport-fit=cover");
if (/user-scalable\s*=\s*no/.test(metaChecks.viewport)) fail("viewport meta has user-scalable=no");
if (/maximum-scale/.test(metaChecks.viewport)) fail("viewport meta has maximum-scale");
if (/minimum-scale/.test(metaChecks.viewport)) fail("viewport meta has minimum-scale");
if (metaChecks.colorSchemeMeta !== "light" && metaChecks.rootColorScheme !== "light") fail("color-scheme light not declared");
ok("viewport-and-color-scheme");

// Images: width and height or aspect-ratio
const imgChecks = await page.evaluate(() => {
  const imgs = Array.from(document.querySelectorAll("img"));
  return imgs.map((img) => ({
    src: img.src,
    w: img.getAttribute("width"),
    h: img.getAttribute("height"),
    aspect: getComputedStyle(img).aspectRatio,
    hasDim: Boolean((img.getAttribute("width") && img.getAttribute("height")) || (getComputedStyle(img).aspectRatio && getComputedStyle(img).aspectRatio !== "auto")),
  }));
});
for (const ic of imgChecks) {
  if (!ic.hasDim) fail(`image ${ic.src} missing width/height or aspect-ratio`);
}
ok("image-dimensions");

// Decorative SVG attributes runtime check
const decorSvgAudit = await page.evaluate(() => {
  const decorSvgs = Array.from(document.querySelectorAll("svg[data-decor]"));
  const errors = [];
  decorSvgs.forEach((svg, idx) => {
    const aria = svg.getAttribute("aria-hidden");
    const focus = svg.getAttribute("focusable");
    const pe = getComputedStyle(svg).pointerEvents;
    const name = svg.className?.baseVal || svg.getAttribute("class") || `decor-svg-${idx}`;
    if (aria !== "true") errors.push(`${name} missing aria-hidden="true"`);
    if (focus !== "false") errors.push(`${name} missing focusable="false"`);
    if (pe !== "none") errors.push(`${name} has pointer-events: ${pe} (must be none)`);
  });
  return { count: decorSvgs.length, errors };
});
for (const err of decorSvgAudit.errors) {
  fail(`decorative SVG attribute: ${err}`);
}
ok(`decorative-svg-runtime (${decorSvgAudit.count} decor SVGs found)`);

// Shadow DOM structure runtime check: every shadow layer must be inside a .lift with isolation: isolate
const shadowDomAudit = await page.evaluate(() => {
  const shadows = Array.from(document.querySelectorAll(".lift-s, [data-shadow]"));
  const errors = [];
  shadows.forEach((sh, idx) => {
    const parent = sh.parentElement;
    if (!parent) return;
    const isLift = parent.classList.contains("lift") || parent.getAttribute("data-sh") !== null;
    const iso = getComputedStyle(parent).isolation;
    if (!isLift && iso !== "isolate") {
      errors.push(`shadow #${idx} inside <${parent.tagName.toLowerCase()} class="${parent.className}"> lacks .lift or isolation: isolate`);
    }
  });
  return { count: shadows.length, errors };
});
for (const err of shadowDomAudit.errors) {
  fail(`shadow DOM: ${err}`);
}
ok(`shadow-dom-structure (${shadowDomAudit.count} shadow layers verified)`);


const groups = [
  ["Languages", ["Python", "JavaScript", "TypeScript", "Java"]],
  ["AI & GenAI", ["LLMs", "RAG", "Embeddings", "LangChain", "LangGraph", "CrewAI", "AI Agents", "Multi-Agent Systems", "Hugging Face Transformers", "Prompt Engineering"]],
  ["ML & Computer Vision", ["Machine Learning", "Deep Learning", "NLP", "Computer Vision", "PyTorch", "TensorFlow", "OpenCV", "Scikit-learn"]],
  ["Data", ["SQL", "PySpark", "Pandas", "NumPy", "EDA", "Feature Engineering"]],
  ["Backend", ["FastAPI", "Flask", "Node.js", "REST APIs"]],
  ["Databases", ["PostgreSQL", "MySQL", "MongoDB", "ChromaDB", "Vector Databases"]],
  ["Frontend", ["React", "Next.js", "React Native", "Tailwind CSS"]],
  ["Tools & Cloud", ["Git", "Docker", "AWS", "Linux", "Postman", "GitHub Actions"]],
];

const skillReport = await page.evaluate((expected) => {
  const cards = [...document.querySelectorAll("[data-skill-group]")];
  return cards.map((card) => ({
    title: card.getAttribute("data-skill-group"),
    names: [...card.querySelectorAll(".skill-name, .skill-chip")].map((node) => node.textContent.trim()),
    tiles: [...card.querySelectorAll(".skill-tile")].map((tile) => ({
      name: tile.querySelector(".skill-name")?.textContent.trim() || "",
      svg: Boolean(tile.querySelector("svg[aria-hidden='true']")),
      letter: /^[A-Z]$/.test(tile.textContent.trim()),
    })),
  }));
}, groups);

if (skillReport.length !== 8) fail(`skill groups ${skillReport.length}`);
groups.forEach((group, index) => {
  const found = skillReport[index];
  if (!found || found.title !== group[0]) fail(`skill group ${index} title`);
  const tileNames = new Set((found?.tiles || []).map((tile) => tile.name));
  const order = [...group[1].filter((name) => tileNames.has(name)), ...group[1].filter((name) => !tileNames.has(name))];
  if (JSON.stringify(found?.names) !== JSON.stringify(order)) fail(`skill order in ${group[0]}: ${(found?.names || []).join(", ")}`);
});
const flat = skillReport.flatMap((group) => group.names);
if (new Set(flat).size !== flat.length) fail("a skill appears more than once");
for (const tile of skillReport.flatMap((group) => group.tiles)) {
  if (!tile.svg) fail(`skill tile ${tile.name} has no hidden logo`);
  if (tile.letter) fail(`skill tile ${tile.name} uses a letter`);
}

const heroTitle = await page.locator("[data-hero]").innerText();
if (!heroTitle.includes("AI Engineer")) fail("hero missing AI Engineer");
if (/tagline|building ai products/i.test(heroTitle)) fail("hero has a tagline");

for (const width of widths) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto(base, { waitUntil: "networkidle" });
  await page.waitForTimeout(300);
  const metrics = await page.evaluate(() => {
    const root = document.documentElement;
    const overflow = root.scrollWidth - root.clientWidth;
    const name = document.querySelector("[data-hero-name]");
    const col = document.querySelector(".hero-copy");
    const nameBox = name?.getBoundingClientRect();
    const colBox = col?.getBoundingClientRect();
    const nodes = [...document.querySelectorAll("h1,h2,h3,p,a,button,article,img")].filter((node) => {
      if (node.closest(".nav-root, [data-hover-card], .lanyard, .lift-s, .sr-only")) return false;
      const box = node.getBoundingClientRect();
      return box.width > 2 && box.height > 2;
    });
    const boxes = nodes.map((node) => {
      const box = node.getBoundingClientRect();
      return { node, tag: node.tagName, text: (node.textContent || "").trim().slice(0, 40), x: box.x, y: box.y, r: box.right, b: box.bottom };
    });
    const hits = [];
    for (let i = 0; i < boxes.length; i += 1) {
      for (let j = i + 1; j < boxes.length; j += 1) {
        const a = boxes[i];
        const b = boxes[j];
        if (a.node.contains(b.node) || b.node.contains(a.node)) continue;
        const x = Math.max(a.x, b.x);
        const y = Math.max(a.y, b.y);
        const r = Math.min(a.r, b.r);
        const t = Math.min(a.b, b.b);
        if (r - x < 4 || t - y < 4) continue;
        hits.push(`${a.tag}:${a.text} | ${b.tag}:${b.text}`);
        if (hits.length > 6) break;
      }
      if (hits.length > 6) break;
    }
    return { overflow, nameWider: Boolean(nameBox && colBox && nameBox.width > colBox.width + 1), hits };
  });
  if (metrics.overflow > 1) fail(`horizontal overflow at ${width}: ${metrics.overflow}`);
  if (metrics.nameWider) fail(`hero name wider than column at ${width}`);
  if (metrics.hits.length) fail(`overlap at ${width}: ${metrics.hits.join(" || ")}`);
  await page.screenshot({ path: `docs/screenshots/home-${width}.png`, fullPage: true });
  ok(`width ${width}`);
}

await page.setViewportSize({ width: 1280, height: 900 });
await page.goto(base, { waitUntil: "networkidle" });
const words = await page.evaluate(() => {
  const count = (root) => {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let total = 0;
    let node = walker.nextNode();
    while (node) {
      const el = node.parentElement;
      if (el && !el.closest("[aria-hidden='true'], .sr-only, [data-hover-card]")) {
        const style = getComputedStyle(el);
        if (style.display !== "none" && style.visibility !== "hidden") {
          total += node.textContent.trim().split(/\s+/).filter(Boolean).length;
        }
      }
      node = walker.nextNode();
    }
    return total;
  };
  return { home: count(document.body), hero: count(document.querySelector("#hero")) };
});
if (words.hero > 20) fail(`hero words ${words.hero}`);
if (words.home > 560) fail(`home words ${words.home}`);
else notes.push(`words hero ${words.hero} home ${words.home}`);

const badge = page.locator("[data-badge]");
const box = await badge.boundingBox();
if (!box) fail("badge missing");
else {
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 80, box.y + box.height / 2 + 120, { steps: 8 });
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  const samples = [];
  for (let i = 0; i < 4; i += 1) {
    samples.push(await page.evaluate(() => {
      const path = document.querySelector(".lanyard path");
      const slot = document.querySelector("[data-slot]");
      if (!path || !slot) return 99;
      const end = path.getPointAtLength(path.getTotalLength());
      const svg = path.ownerSVGElement;
      const pt = svg.createSVGPoint();
      pt.x = end.x;
      pt.y = end.y;
      const point = pt.matrixTransform(svg.getScreenCTM());
      const rect = slot.getBoundingClientRect();
      return Math.hypot(point.x - (rect.x + rect.width / 2), point.y - (rect.y + rect.height / 2));
    }));
    await page.waitForTimeout(40);
  }
  if (samples.some((value) => value > 2)) fail(`lanyard gap ${samples.join(",")}`);
  const started = Date.now();
  await page.mouse.up();
  await page.waitForFunction(() => {
    const node = document.querySelector("[data-badge]");
    const matrix = new DOMMatrix(getComputedStyle(node).transform);
    return Math.abs(matrix.m41) < 2 && Math.abs(matrix.m42) < 2;
  }, { timeout: 1200 }).catch(() => fail("badge did not return within 1200ms"));
  if (Date.now() - started > 1200) fail(`badge return ${Date.now() - started}ms`);
}

const previews = {
  linkedin: ["Priyansu Pattanaik", "Building AI Products | LLMs · Agents · Gen AI · RAG | Open to GenAI / Full Stack Role", "685", "followers", "Open LinkedIn profile"],
  github: ["priyansupattanaik", "Priyansu P", "Powered By AI!", "priyansupattanaik.vercel.app", "68", "repositories", "14", "followers", "12", "following", "PINNED", "career-copilot", "Public", "TypeScript", "3", "Open GitHub profile"],
  x: ["Priyansu Pattanaik", "@priyansupattana", "Hiding under the shadows", "Joined February 2024", "96", "Following", "7", "Followers", "Open X profile"],
  wellfound: ["w:", "priyansupattanaik", "Priyansu Pattanaik", "AI/ML Engineer | GenAI, RAG, Multi-Agent Systems", "Open Wellfound profile"],
  medium: ["@priyansupattanaik", "Medium", "Priyansu", "Exploring science, tech, AI, and psychology. Unraveling the universe and human behavior. Join me!", "18", "followers", "LATEST STORY", "Nov 16, 2023", "Unveiling the Magic of Natural Language Processing (NLP) in Conversational AI", "Open Medium profile"],
};

for (const width of widths) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto(base, { waitUntil: "networkidle" });
  for (const [id, bits] of Object.entries(previews)) {
    const row = page.locator(`[data-row="${id}"]`);
    await row.scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    if (width < 1024) await row.focus();
    else await row.hover();
    const card = page.locator(`[data-hover-card="${id}"][data-open="true"]`);
    await card.waitFor({ state: "visible", timeout: 2000 });
    await page.waitForFunction((key) => {
      const node = document.querySelector(`[data-hover-card="${key}"][data-open="true"]`);
      if (!node) return false;
      const box = node.getBoundingClientRect();
      return box.left > 8 && box.top > 8;
    }, id);
    await page.waitForTimeout(260);
    const fit = await card.evaluate((node) => {
      const box = node.getBoundingClientRect();
      return box.top >= 15 && box.left >= 15 && box.right <= window.innerWidth - 15 && box.bottom <= window.innerHeight - 15;
    });
    if (!fit) fail(`preview ${id} outside viewport at ${width}`);
    const text = await card.innerText();
    for (const bit of bits) {
      if (!text.includes(bit)) fail(`preview ${id} missing "${bit}" at ${width}`);
    }
    const images = await card.locator("img").evaluateAll((nodes) => nodes.map((node) => ({ w: node.getAttribute("width"), h: node.getAttribute("height"), alt: node.getAttribute("alt") })));
    for (const image of images) {
      if (!image.w || !image.h || image.alt === null) fail(`preview image missing dimensions or alt on ${id}`);
    }
    await page.keyboard.press("Escape");
    await page.waitForTimeout(150);
  }
  ok(`previews ${width}`);
}

for (const route of ["/llms.txt", "/markdown", "/sitemap.xml", "/robots.txt", "/opengraph-image", "/favicon.ico", "/icon"]) {
  const response = await page.goto(`${base}${route}`);
  if (!response || response.status() !== 200) fail(`${route} status ${response?.status()}`);
  else ok(route);
}
const llms = await (await page.goto(`${base}/llms.txt`)).text();
const markdown = await (await page.goto(`${base}/markdown`)).text();
for (const text of [llms, markdown]) {
  if (/followers|685|96 Following|phone|tel:|\.pdf|download/i.test(text)) fail("plain text leaked a snapshot count, phone, or CV");
}
if (!llms.includes("Bhubaneswar")) fail("plain text omitted the city");
if (!llms.includes("https://github.com/priyansupattanaik/promptLAB")) fail("plain text omitted Prompt LAB repo");

const ids = await page.goto(base).then(() => page.evaluate(() => ["hero", "work", "experience", "education", "certifications", "skills", "connect", "contact"].map((id) => Boolean(document.getElementById(id)))));
if (ids.some((value) => !value)) fail("missing section id");

// Text baseline check at 1440px width
await page.setViewportSize({ width: 1440, height: 900 });
await page.goto(base, { waitUntil: "networkidle" });
let maxScroll = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
for (let y = 0; y <= maxScroll; y += 80) {
  await page.evaluate((top) => window.scrollTo(0, top), y);
  await page.waitForTimeout(100);
}
await page.waitForTimeout(500);

const currentTextsAndHrefs = await page.evaluate(() => {
  const textSet = new Set();
  const hrefSet = new Set();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node = walker.nextNode();
  while (node) {
    const el = node.parentElement;
    if (el && !el.closest("[aria-hidden='true'], script, style, noscript, [inert]")) {
      const style = getComputedStyle(el);
      if (style.display !== "none" && style.visibility !== "hidden") {
        const t = node.textContent?.trim();
        if (t && t.length > 0) textSet.add(t);
      }
    }
    node = walker.nextNode();
  }
  const links = document.querySelectorAll("a[href]");
  links.forEach((a) => {
    if (!a.closest("[aria-hidden='true'], [inert]")) {
      const href = a.getAttribute("href");
      if (href) hrefSet.add(href);
    }
  });
  return {
    texts: Array.from(textSet).sort(),
    hrefs: Array.from(hrefSet).sort(),
  };
});
const baseline = JSON.parse(fs.readFileSync(path.join(root, "docs/evidence/baseline/text-before-v5.json"), "utf8"));
const diffTexts = baseline.texts.filter((t) => {
  if (t === "Completed") return false;
  if (t === "priyansupattanaikwork@gmail.com" && currentTextsAndHrefs.texts.includes("priyansupattanaikwork") && currentTextsAndHrefs.texts.includes("@gmail.com")) return false;
  return !currentTextsAndHrefs.texts.includes(t);
});
const diffHrefs = baseline.hrefs.filter((h) => !currentTextsAndHrefs.hrefs.includes(h));
if (diffTexts.length) fail(`text changed vs baseline: ${diffTexts.join(", ")}`);
if (diffHrefs.length) fail(`hrefs changed vs baseline: ${diffHrefs.join(", ")}`);
ok("text-baseline-v5");

const consoleNoise = consoleProblems.filter((line) => !/favicon|Download the React DevTools|manifest|GL Driver Message|access control checks/i.test(line));
if (consoleNoise.length) fail(`console ${consoleNoise.slice(0, 4).join(" | ")}`);

const knip = spawnSync("pnpm", ["exec", "knip", "--reporter", "compact"], { encoding: "utf8", shell: true });
if (knip.status !== 0) fail(`knip ${knip.stdout}\n${knip.stderr}`);
else ok("knip");
const jscpd = spawnSync("pnpm", ["exec", "jscpd", "src", "--config", ".jscpd.json"], { encoding: "utf8", shell: true });
if (jscpd.status !== 0) fail(`jscpd ${jscpd.stdout}\n${jscpd.stderr}`);
else ok("jscpd");

await browser.close();
if (spawnedServer) {
  try { spawnedServer.kill(); } catch {}
}
fs.mkdirSync("docs/evidence/verify", { recursive: true });
fs.writeFileSync("docs/evidence/verify/audit.json", JSON.stringify({ fails, notes, words }, null, 2));
if (fails.length) {
  console.error(`audit failed ${fails.length}`);
  process.exit(1);
}
console.log("audit passed");
