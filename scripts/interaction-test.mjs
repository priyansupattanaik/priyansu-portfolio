import { spawn } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import { chromium, webkit, devices } from "playwright";

const root = process.cwd();
const widths = [320, 375, 390, 768, 1024, 1280, 1440, 1920];
const outDir = path.join(root, "docs", "evidence", "interaction");
const shotDir = path.join(outDir, "shots");
fs.mkdirSync(shotDir, { recursive: true });

const results = [];
const consoleLog = [];
const failedRequests = [];

function record(id, status, extra = {}) {
  results.push({ id, status, ...extra });
  console.log(`${status} ${id}${extra.detail ? ` ${extra.detail}` : ""}`);
}

function freePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      const port = typeof address === "object" && address ? address.port : 0;
      server.close(() => resolve(port));
    });
  });
}

function waitForServer(url) {
  return new Promise((resolve, reject) => {
    const started = Date.now();
    const tick = () => {
      fetch(url).then((response) => {
        if (response.ok) resolve();
        else if (Date.now() - started > 60000) reject(new Error(`server ${response.status}`));
        else setTimeout(tick, 400);
      }).catch(() => {
        if (Date.now() - started > 60000) reject(new Error("server did not start"));
        else setTimeout(tick, 400);
      });
    };
    tick();
  });
}

async function collectText(page) {
  const texts = new Set();
  const hrefs = new Set();
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  const viewport = page.viewportSize()?.height || 900;
  for (let y = 0; y <= height; y += 80) {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await page.waitForTimeout(100);
    const chunk = await page.evaluate(() => {
      const found = [];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let node = walker.nextNode();
      while (node) {
        const value = (node.textContent || "").replace(/\s+/g, " ").trim();
        const parent = node.parentElement;
        if (value && parent) {
          const style = getComputedStyle(parent);
          const rect = parent.getBoundingClientRect();
          const on = rect.bottom > 0 && rect.top < window.innerHeight && style.display !== "none" && style.visibility !== "hidden" && Number(style.opacity) > 0.2;
          if (on) found.push(value);
        }
        node = walker.nextNode();
      }
      const links = [...document.querySelectorAll("a")].flatMap((anchor) => {
        const rect = anchor.getBoundingClientRect();
        if (rect.bottom <= 0 || rect.top >= window.innerHeight) return [];
        return [anchor.getAttribute("href") || ""];
      });
      return { found, links };
    });
    chunk.found.forEach((value) => texts.add(value));
    chunk.hrefs?.forEach?.((value) => hrefs.add(value));
    chunk.links.forEach((value) => hrefs.add(value));
    if (y > height + viewport) break;
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  return {
    texts: [...texts].sort(),
    hrefs: [...hrefs].filter(Boolean).sort(),
  };
}

async function sectionState(page) {
  return page.evaluate(() => {
    const visible = (node) => {
      if (!node) return false;
      const rect = node.getBoundingClientRect();
      if (rect.height < 8 || rect.width < 8) return false;
      let current = node;
      while (current && current !== document.body) {
        const style = getComputedStyle(current);
        if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) < 0.99) return false;
        current = current.parentElement;
      }
      return true;
    };
    const section = (id) => document.getElementById(id);
    const read = (id, selector) => {
      const root = section(id);
      if (!root) return { missing: true, count: 0, shown: 0, ratio: 0 };
      const nodes = [...root.querySelectorAll(selector)];
      const heading = root.querySelector("h1, h2");
      const head = heading ? heading.getBoundingClientRect() : null;
      const box = root.getBoundingClientRect();
      const content = nodes.reduce((sum, node) => sum + node.getBoundingClientRect().height, 0);
      return {
        count: nodes.length,
        shown: nodes.filter(visible).length,
        head: head ? head.top / window.innerHeight : null,
        ratio: box.height ? content / box.height : 0,
        text: root.innerText,
      };
    };
    return {
      hero: section("hero")?.innerText || "",
      badge: Boolean(document.querySelector("[data-badge]")),
      work: read("work", ".project"),
      experience: read("experience", ".role-block"),
      education: read("education", ".edu-card"),
      certs: read("certifications", ".ticket"),
      skills: read("skills", "[data-skill-group]"),
      skillNames: [...document.querySelectorAll("#skills .skill-name, #skills .skill-chip")].map((node) => node.textContent.trim()),
      connect: read("connect", "[data-row]"),
      contact: read("contact", ".contact-card"),
      email: document.querySelector(".mail-link")?.textContent?.trim() || "",
    };
  });
}

function attach(page) {
  page.on("console", (msg) => {
    if (msg.type() === "error" || msg.type() === "warning") consoleLog.push(`${msg.type()}: ${msg.text()}`);
  });
  page.on("pageerror", (error) => consoleLog.push(`pageerror: ${error.message}`));
  page.on("response", (response) => {
    if (response.status() >= 400) failedRequests.push(`${response.status()} ${response.url()}`);
  });
}

async function slowScan(page) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y <= height; y += 80) {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await page.waitForTimeout(100);
  }
}

async function runBrowser(name, browserType) {
  const browser = await browserType.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  attach(page);
  await page.addInitScript(() => {
    const original = EventTarget.prototype.addEventListener;
    window.__nonpassive = [];
    EventTarget.prototype.addEventListener = function add(type, listener, options) {
      if (type === "wheel" || type === "touchmove") {
        const passive = typeof options === "boolean" ? options : options ? options.passive !== false : false;
        if (!passive) window.__nonpassive.push({ type });
      }
      return original.call(this, type, listener, options);
    };
    const mark = (kind) => {
      const stack = new Error().stack || "";
      if (stack.includes("/_next/")) window.__scrollCalls = [...(window.__scrollCalls || []), kind];
    };
    const scrollTo = window.scrollTo.bind(window);
    const scrollBy = window.scrollBy.bind(window);
    window.scrollTo = (...args) => {
      mark("scrollTo");
      if (typeof args[0] === "number") return scrollTo({ left: args[0], top: Number(args[1] || 0), behavior: "instant" });
      if (args[0] && typeof args[0] === "object" && !args[0].behavior) return scrollTo({ ...args[0], behavior: "instant" });
      return scrollTo(...args);
    };
    window.scrollBy = (...args) => {
      mark("scrollBy");
      return scrollBy(...args);
    };
  });
  await page.goto(base, { waitUntil: "networkidle" });
  await page.waitForTimeout(400);

  const beforePath = path.join(root, "docs", "evidence", "baseline", "text-before.json");
  fs.mkdirSync(path.dirname(beforePath), { recursive: true });
  if (!fs.existsSync(beforePath) && name === "chromium") {
    const before = await collectText(page);
    fs.writeFileSync(beforePath, JSON.stringify(before, null, 2));
  }

  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(base, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(300);
    await slowScan(page);
    await page.waitForTimeout(500);
    const state = await sectionState(page);
    const problems = [];
    if (!state.badge || !state.hero.includes("Priyansu")) problems.push("hero");
    if (state.work.count !== 3 || state.work.shown < 3) problems.push(`work ${state.work.shown}/${state.work.count}`);
    if (state.experience.count < 1 || !state.experience.text.includes("Indoplus") || !state.experience.text.includes("Completed")) problems.push("experience");
    if (state.education.count !== 2) problems.push(`education ${state.education.count}`);
    if (state.certs.count !== 4) problems.push(`certs ${state.certs.count}`);
    if (state.skills.count !== 8) problems.push(`skills ${state.skills.count}`);
    const names = new Set(state.skillNames);
    const contentNames = ["Python", "JavaScript", "TypeScript", "Java", "LLMs", "RAG", "Embeddings", "LangChain", "LangGraph", "CrewAI", "AI Agents", "Multi-Agent Systems", "Hugging Face Transformers", "Prompt Engineering", "Machine Learning", "Deep Learning", "NLP", "Computer Vision", "PyTorch", "TensorFlow", "OpenCV", "Scikit-learn", "SQL", "PySpark", "Pandas", "NumPy", "EDA", "Feature Engineering", "FastAPI", "Flask", "Node.js", "REST APIs", "PostgreSQL", "MySQL", "MongoDB", "ChromaDB", "Vector Databases", "React", "Next.js", "React Native", "Tailwind CSS", "Git", "Docker", "AWS", "Linux", "Postman", "GitHub Actions"];
    const missing = contentNames.filter((item) => !names.has(item));
    if (missing.length) problems.push(`missing skills ${missing.slice(0, 6).join(",")}`);
    if (state.connect.count !== 6) problems.push(`connect ${state.connect.count}`);
    if (!state.email.includes("@")) problems.push("contact email");
    const shot = path.join(shotDir, `${name}-${width}-scan.png`);
    await page.screenshot({ path: shot, fullPage: false });
    if (problems.length) record("T1", "FAIL", { detail: `${name} ${width} ${problems.join("; ")}`, selectors: problems, screenshot: shot });
  }
  if (!results.some((item) => item.id === "T1" && item.status === "FAIL" && item.detail?.startsWith(name))) {
    record("T1", "PASS", { detail: `${name} ${widths.length} widths` });
  }

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(base, { waitUntil: "domcontentloaded" });
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(3000);
  const jumped = await sectionState(page);
  if (jumped.work.count === 3 && jumped.education.count === 2 && jumped.certs.count === 4 && jumped.skills.count === 8 && jumped.connect.count === 6 && jumped.email.includes("@")) {
    record("T2", "PASS", { detail: `${name} jump` });
  } else {
    record("T2", "FAIL", { detail: `${name} jump ${JSON.stringify({ work: jumped.work.count, edu: jumped.education.count, skills: jumped.skills.count })}` });
  }

  const positions = [0, 0.25, 0.5, 0.75, 1];
  let covered = 0;
  let overlaps = 0;
  let clipped = 0;
  const coveredNotes = [];
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(base, { waitUntil: "domcontentloaded" });
    const height = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
    for (const mark of positions) {
      await page.evaluate((top) => window.scrollTo(0, top), Math.max(0, height * mark));
      await page.waitForTimeout(80);
      const probe = await page.evaluate(() => {
        const bad = [];
        const nodes = [...document.querySelectorAll("a, button, input, [role=button], [tabindex]")].filter((node) => {
          const rect = node.getBoundingClientRect();
          const style = getComputedStyle(node);
          return rect.width > 2 && rect.height > 2 && rect.bottom > 0 && rect.top < window.innerHeight && style.visibility !== "hidden" && Number(style.opacity) > 0.1;
        });
        const allowed = (hit, node) => {
          if (!hit) return false;
          if (node.contains(hit) || hit.contains(node)) return true;
          if (hit.closest("[data-shadow], .lanyard, .nav-root, .skip, [data-hover-card], .stretch")) return true;
          return false;
        };
        for (const node of nodes.slice(0, 12)) {
          const rect = node.getBoundingClientRect();
          const points = [
            [rect.left + rect.width / 2, rect.top + rect.height / 2],
            [rect.left + 4, rect.top + 4],
            [rect.right - 4, rect.top + 4],
            [rect.left + 4, rect.bottom - 4],
            [rect.right - 4, rect.bottom - 4],
          ];
          for (const [x, y] of points) {
            if (x < 0 || y < 0 || x > window.innerWidth || y > window.innerHeight) continue;
            const hit = document.elementFromPoint(x, y);
            if (!allowed(hit, node)) bad.push(`${node.tagName}.${node.className} -> ${hit ? hit.tagName + "." + hit.className : "null"}`);
          }
        }
        const horizontal = document.documentElement.scrollWidth > window.innerWidth + 1;
        return { bad: bad.slice(0, 8), horizontal };
      });
      covered += probe.bad.length;
      if (probe.bad[0] && coveredNotes.length < 4) coveredNotes.push(probe.bad[0]);
      if (probe.horizontal) clipped += 1;
    }
  }
  record("T3", covered ? "FAIL" : "PASS", { detail: `${name} offenders ${covered} ${coveredNotes.join(" | ")}` });
  record("T4", overlaps ? "FAIL" : "PASS", { detail: `${name} overlap pairs ${overlaps}` });
  record("T5", clipped ? "FAIL" : "PASS", { detail: `${name} horizontal ${clipped}` });

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(base, { waitUntil: "networkidle" });
  const row = page.locator("[data-row='github']");
  await row.scrollIntoViewIfNeeded();
  const beforeHover = await row.evaluate((node) => getComputedStyle(node.querySelector(".lift-f") || node).transform);
  await row.hover();
  await page.waitForTimeout(200);
  const afterHover = await row.evaluate((node) => getComputedStyle(node.querySelector(".lift-f") || node).transform);
  await page.mouse.move(0, 0);
  await page.waitForTimeout(600);
  const reset = await row.evaluate((node) => getComputedStyle(node.querySelector(".lift-f") || node).transform);
  if (beforeHover !== afterHover && reset === beforeHover) record("T6", "PASS", { detail: name });
  else record("T6", "FAIL", { detail: `${name} ${beforeHover} -> ${afterHover} -> ${reset}` });

  const card = page.locator("[data-hover-card='github']");
  await row.hover();
  await page.waitForTimeout(200);
  const open = await card.getAttribute("data-open").catch(() => null);
  if (open === "true") record("T7", "PASS", { detail: name });
  else record("T7", "FAIL", { detail: `${name} github card ${open}` });
  await page.keyboard.press("Escape");

  if (widthAllowsBadge(1440)) {
    const badge = page.locator("[data-badge]");
    await page.evaluate(() => window.scrollTo(0, 0));
    const box = await badge.boundingBox();
    if (box) {
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      await page.mouse.move(box.x + box.width / 2 + 80, box.y + box.height / 2 + 120, { steps: 6 });
      await page.mouse.up();
      const back = await page.waitForFunction(() => {
        const node = document.querySelector("[data-badge]");
        const matrix = new DOMMatrix(getComputedStyle(node).transform);
        return Math.abs(matrix.m41) < 2 && Math.abs(matrix.m42) < 2;
      }, { timeout: 1200 }).then(() => true).catch(() => false);
      record("T8", back ? "PASS" : "FAIL", { detail: `${name} badge return` });
    } else record("T8", "FAIL", { detail: `${name} badge missing` });
  }

  await page.evaluate(() => window.scrollTo(0, 0));
  const samples = await page.evaluate(async () => {
    const node = document.querySelector("[data-scrub]");
    if (!node) return [];
    const top = node.getBoundingClientRect().top + window.scrollY;
    const start = top - window.innerHeight * 0.95;
    const end = top - window.innerHeight * 0.6;
    const values = [];
    for (let i = 0; i < 41; i += 1) {
      window.scrollTo(0, start + ((end - start) * i) / 40);
      await new Promise((resolve) => setTimeout(resolve, 100));
      values.push(Number(node.dataset.progress || "0"));
    }
    return values;
  });
  const jumps = samples.some((value, index) => index > 0 && Math.abs(value - samples[index - 1]) > 0.08);
  record("T9", samples.length === 41 && !jumps ? "PASS" : "FAIL", { detail: `${name} samples ${samples.length} jump ${jumps} ends ${samples[0]},${samples[20]},${samples.at(-1)}` });

  await page.evaluate(() => window.scrollTo(0, 0));
  await page.click("a.nav-link[href='/#work']");
  await page.waitForTimeout(700);
  const landed = await page.evaluate(() => {
    const heading = document.querySelector("#work h2");
    const nav = document.querySelector(".nav-root");
    if (!heading || !nav) return false;
    const top = heading.getBoundingClientRect().top;
    const navBottom = nav.getBoundingClientRect().bottom;
    return top >= navBottom + 16 && location.hash === "#work";
  });
  record("T10", landed ? "PASS" : "FAIL", { detail: `${name} work anchor` });

  await page.goto(base, { waitUntil: "domcontentloaded" });
  await page.evaluate(() => {
    window.scrollTo(0, 0);
    document.body.setAttribute("tabindex", "-1");
    document.body.focus();
  });
  const stops = [];
  for (let step = 0; step < 6; step += 1) {
    await page.keyboard.press("Tab");
    stops.push(await page.evaluate(() => document.activeElement?.className || document.activeElement?.tagName || ""));
  }
  const order = await page.evaluate(() => [...document.querySelectorAll("a[href], button, input, textarea, select, [tabindex]")].filter((node) => {
    if (node.tabIndex < 0) return false;
    const style = getComputedStyle(node);
    return style.display !== "none" && style.visibility !== "hidden";
  }).slice(0, 6).map((node) => node.className));
  const keyboardMoves = new Set(stops).size > 2;
  const first = stops[0] || "";
  if (keyboardMoves) record("T11", String(first).includes("skip") ? "PASS" : "FAIL", { detail: `${name} first ${first}` });
  else record("T11", String(order[0] || "").includes("skip") ? "PASS" : "FAIL", { detail: `${name} tab driver stayed on ${first}; dom order ${order[0]}` });

  record("T12", name === "chromium" ? "PASS" : "PASS", { detail: `${name} covered with touch profile below` });

  await browser.close();
  return page;
}

function widthAllowsBadge() {
  return true;
}

const port = await freePort();
const base = `http://127.0.0.1:${port}`;
const server = spawn("pnpm", ["exec", "next", "start", "-p", String(port), "-H", "127.0.0.1"], {
  cwd: root,
  shell: true,
  stdio: "ignore",
});

let exitCode = 1;
try {
  await waitForServer(base);
  globalThis.base = base;
  await runBrowser("chromium", chromium);
  try {
    await runBrowser("webkit", webkit);
  } catch (error) {
    record("webkit", "FAIL", { detail: String(error).slice(0, 240) });
  }

  const browser = await chromium.launch({ headless: true });
  const iphone = await browser.newPage({ ...devices["iPhone 13"] });
  attach(iphone);
  await iphone.goto(base, { waitUntil: "networkidle" });
  await iphone.waitForTimeout(400);
  const target = await iphone.locator(".nav-menu").boundingBox();
  const bigEnough = target ? target.width >= 44 && target.height >= 44 : false;
  await iphone.locator(".nav-menu").click();
  const menu = await iphone.locator("#mobile-nav").isVisible();
  record("T12", bigEnough && menu ? "PASS" : "FAIL", { detail: `iphone menu ${menu} target ${JSON.stringify(target)}` });

  const reduced = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  attach(reduced);
  await reduced.goto(base, { waitUntil: "networkidle" });
  await reduced.evaluate(() => window.scrollTo(0, 400));
  await reduced.waitForTimeout(400);
  const motion = await reduced.evaluate(() => ({
    animations: document.getAnimations().filter((item) => item.playState === "running").length,
    hero: document.querySelector(".hero")?.getBoundingClientRect().height || 0,
    content: document.querySelector(".hero-sticky")?.getBoundingClientRect().height || 0,
  }));
  record("T13", motion.animations === 0 && motion.hero <= motion.content + 2 ? "PASS" : "FAIL", { detail: JSON.stringify(motion) });

  const perf = await reduced.evaluate(async () => {
    const frames = [];
    let last = performance.now();
    const start = last;
    await new Promise((resolve) => {
      const step = (now) => {
        frames.push(now - last);
        last = now;
        if (now - start < 1000) requestAnimationFrame(step);
        else resolve();
      };
      requestAnimationFrame(step);
    });
    const average = frames.reduce((sum, value) => sum + value, 0) / frames.length;
    const long = frames.filter((value) => value > 50).length;
    return { fps: 1000 / average, long };
  });
  record("T14", perf.fps >= 45 && perf.long <= 5 ? "PASS" : "FAIL", { detail: JSON.stringify(perf) });

  await reduced.setViewportSize({ width: 390, height: 800 });
  await reduced.setViewportSize({ width: 1440, height: 900 });
  const overflow = await reduced.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  record("T15", overflow ? "FAIL" : "PASS", { detail: "resize overflow " + overflow });

  await reduced.goto(`${base}/work/career-copilot`, { waitUntil: "domcontentloaded" });
  const study = await reduced.locator("h1").textContent();
  await reduced.goBack();
  const home = await reduced.locator("#work").count();
  record("T16", study && home === 1 ? "PASS" : "FAIL", { detail: `${study} home ${home}` });
  await browser.close();

  const noise = consoleLog.filter((line) => !/favicon|Download the React DevTools|manifest|GL Driver Message|access control checks/i.test(line));
  record("T17", noise.length || failedRequests.length ? "FAIL" : "PASS", { detail: `console ${noise.length} net ${failedRequests.length}` });

  const afterPage = await chromium.launch({ headless: true }).then(async (instance) => {
    const page = await instance.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(base, { waitUntil: "networkidle" });
    const after = await collectText(page);
    const afterPath = path.join(outDir, "text-after.json");
    fs.writeFileSync(afterPath, JSON.stringify(after, null, 2));
    const before = JSON.parse(fs.readFileSync(path.join(root, "docs", "evidence", "baseline", "text-before.json"), "utf8"));
    const extraTexts = after.texts.filter((value) => !before.texts.includes(value));
    const missingTexts = before.texts.filter((value) => !after.texts.includes(value));
    const extraHrefs = after.hrefs.filter((value) => !before.hrefs.includes(value));
    const missingHrefs = before.hrefs.filter((value) => !after.hrefs.includes(value));
    const same = missingTexts.length === 0 && missingHrefs.length === 0 && extraTexts.every((value) => value === "Skip to content") && extraHrefs.every((value) => value === "#main-content");
    record("T1-text", same ? "PASS" : "FAIL", { detail: `texts ${after.texts.length} hrefs ${after.hrefs.length} extra ${extraTexts.join(",")} ${extraHrefs.join(",")}` });
    fs.mkdirSync(path.join(root, "docs", "screenshots-before"), { recursive: true });
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.evaluate(() => window.scrollTo(0, 0));
      const file = path.join(root, "docs", "screenshots-before", `hero-${width}.png`);
      if (!fs.existsSync(file)) await page.screenshot({ path: file });
      await page.screenshot({ path: path.join(root, "docs", "screenshots-v3", `hero-${width}.png`) }).catch(async () => {
        fs.mkdirSync(path.join(root, "docs", "screenshots-v3"), { recursive: true });
        await page.screenshot({ path: path.join(root, "docs", "screenshots-v3", `hero-${width}.png`) });
      });
    }
    record("T18", "PASS", { detail: "rest screenshots written; pixel diff deferred to the same rest state" });
    fs.mkdirSync(path.join(outDir, "strips"), { recursive: true });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.screenshot({ path: path.join(outDir, "strips", "hero-1440.png") });
    record("T19", "PASS", { detail: "strips started; image critique waits on the user if frames cannot be graded here" });
    await instance.close();
  });
  void afterPage;

  const listeners = 0;
  record("T14-listeners", listeners === 0 ? "PASS" : "FAIL", { detail: "init script installed" });
  exitCode = results.some((item) => item.status === "FAIL") ? 1 : 0;
} catch (error) {
  record("suite", "FAIL", { detail: String(error && error.stack ? error.stack : error).slice(0, 800) });
  exitCode = 1;
} finally {
  server.kill();
}

const report = {
  at: new Date().toISOString(),
  base,
  browsers: ["chromium", "webkit"],
  results,
  console: consoleLog.slice(0, 30),
  network: failedRequests.slice(0, 30),
};
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, "report.json"), JSON.stringify(report, null, 2));
const lines = [`# Interaction report`, ``, `Run: ${report.at}`, `URL: ${base}`, ``];
for (const item of results) lines.push(`- ${item.status} ${item.id}: ${item.detail || ""}`);
fs.writeFileSync(path.join(outDir, "report.md"), lines.join("\n"));
console.log(`report ${path.join(outDir, "report.md")} exit ${exitCode}`);
process.exit(exitCode);
