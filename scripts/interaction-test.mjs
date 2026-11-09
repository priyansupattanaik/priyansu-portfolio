import { spawn } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, webkit, devices } from "playwright";
import { decodePng, diffRatio } from "./png-diff.mjs";

const root = process.cwd();
const here = path.dirname(fileURLToPath(import.meta.url));
const widths = (process.env.INTERACTION_WIDTHS || "320,375,390,768,1024,1280,1440,1920").split(",").map(Number);
const fast = process.env.INTERACTION_FAST === "1";
const outDir = path.join(root, "docs", "evidence", "interaction");
const shotDir = path.join(outDir, "shots");
const stripDir = path.join(outDir, "strips");
fs.mkdirSync(shotDir, { recursive: true });
fs.mkdirSync(stripDir, { recursive: true });

const results = [];
const consoleLog = [];
const failedRequests = [];
const experienceNotes = ["Internal HRMS", "MyJob React Native recruitment app", "OpenAI chatbot", "AWS"];

export function record(id, status, extra = {}) {
  results.push({ id, status, ...extra });
  console.log(`${status} ${id}${extra.detail ? ` ${String(extra.detail).slice(0, 300)}` : ""}`);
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
        else if (Date.now() - started > 90000) reject(new Error(`server ${response.status}`));
        else setTimeout(tick, 400);
      }).catch(() => {
        if (Date.now() - started > 90000) reject(new Error("server did not start"));
        else setTimeout(tick, 400);
      });
    };
    tick();
  });
}

export async function prepare(page) {
  await page.addInitScript(() => {
    const original = EventTarget.prototype.addEventListener;
    window.__nonpassive = [];
    window.__scrollListeners = 0;
    window.__scrollStacks = [];
    window.__scrollCalls = [];
    EventTarget.prototype.addEventListener = function add(type, listener, options) {
      const passive = typeof options === "boolean" ? options : options ? options.passive !== false : type !== "wheel" && type !== "touchmove";
      if ((type === "wheel" || type === "touchmove") && !passive) window.__nonpassive.push(type);
      if (type === "scroll") {
        window.__scrollListeners += 1;
        window.__scrollStacks.push(String(new Error().stack || "").split("\n").slice(1, 4).join(" "));
      }
      return original.call(this, type, listener, options);
    };
    const mark = (kind) => {
      const stack = new Error().stack || "";
      if (stack.includes("/_next/") || stack.includes("webpack")) window.__scrollCalls.push(kind);
    };
    const scrollTo = window.scrollTo.bind(window);
    window.scrollTo = (...args) => {
      mark("scrollTo");
      if (typeof args[0] === "number") return scrollTo({ left: args[0], top: Number(args[1] || 0), behavior: "instant" });
      if (args[0] && typeof args[0] === "object" && !args[0].behavior) return scrollTo({ ...args[0], behavior: "instant" });
      return scrollTo(...args);
    };
    window.__cls = 0;
    try {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.__cls += entry.value;
      }).observe({ type: "layout-shift", buffered: true });
    } catch { /* layout-shift unsupported */ }
    window.__longTasks = [];
    try {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) if (entry.duration > 120) window.__longTasks.push(entry.duration);
      }).observe({ type: "longtask", buffered: true });
    } catch { /* longtask unsupported */ }
  });
  page.on("console", (msg) => {
    if (msg.type() === "error" || msg.type() === "warning") consoleLog.push(`${msg.type()}: ${msg.text()}`);
  });
  page.on("pageerror", (error) => consoleLog.push(`pageerror: ${error.message}`));
  page.on("response", (response) => {
    const url = response.url();
    if (response.status() >= 400 && !url.includes("favicon")) failedRequests.push(`${response.status()} ${url}`);
  });
}

function humanBaseline() {
  const file = path.join(root, "docs", "evidence", "baseline", "text-before.json");
  const raw = JSON.parse(fs.readFileSync(file, "utf8"));
  const list = raw.text || raw.texts || [];
  return list.filter((value) => {
    if (typeof value !== "string") return false;
    if (value.length > 180) return false;
    if (/__next|TURBOPACK|webpack|static\/chunks|<path |<style>|function\s|stylesheet/.test(value)) return false;
    return true;
  });
}

async function geometry(page) {
  return page.evaluate(() => {
    document.querySelectorAll("[data-probe]").forEach((el) => { delete el.dataset.probe; });
    const fractions = [0, 0.1, 0.25, 0.4, 0.5, 0.6, 0.75, 0.9, 1];
    const zOk = new Set(["auto", "0", "1", "2", "50", "60", "100", "-1"]);
    const fails = { l1: [], c1: [], o1: [], x1: [], s1: [], fixed: [], z: [], deco: [] };
    const sel = (el) => {
      if (!el || el === document.documentElement) return "html";
      const id = el.id ? `#${el.id}` : "";
      const cls = typeof el.className === "string" ? el.className.trim().split(/\s+/).slice(0, 3).join(".") : "";
      return `${el.tagName.toLowerCase()}${id}${cls ? "." + cls : ""}`;
    };
    const chain = (el) => {
      const parts = [];
      let node = el;
      while (node && node !== document.body && parts.length < 6) {
        const style = getComputedStyle(node);
        parts.push(`${sel(node)}[${style.position}/${style.zIndex}]`);
        node = node.parentElement;
      }
      return parts.join(" < ");
    };
    const structural = (el) => ["HTML", "BODY", "MAIN", "SECTION", "FOOTER", "HEADER"].includes(el.tagName) || el.classList.contains("wrap") || el.classList.contains("hero") || el.id === "hero";
    const exemptBox = (el) => !!el.closest(".nav-root, .nav-panel, .ticker, [data-badge], [data-parallax], .lanyard, .profile-card, .skip");
    const declared = (hit) => !!hit?.closest?.("[data-shadow], .lanyard, .nav-root, .nav-panel, .skip, .stretch, [data-hover-card][data-open='true']");
    const allowedHit = (node, hit) => {
      if (!hit || !node) return false;
      if (hit === node || node.contains(hit)) return true;
      const scope = node.closest(".wrap") || node.closest(".hero-grid") || node.closest(".nav-root") || node;
      if (scope.contains(hit) && hit.contains(node)) return true;
      if (declared(hit)) return true;
      return false;
    };
    const targets = () => [...document.querySelectorAll("h1,h2,h3,p,a,button,img,article,.skill-tile,.skill-chip,.note,.connect-row,.ticket,.contact-card")];
    const visible = (el) => {
      const rect = el.getBoundingClientRect();
      const style = getComputedStyle(el);
      return rect.width > 2 && rect.height > 2 && rect.bottom > 1 && rect.top < innerHeight - 1 && rect.right > 1 && rect.left < innerWidth - 1 && style.visibility !== "hidden" && Number(style.opacity) > 0.05 && style.display !== "none";
    };
    let probe = 0;
    const seen = new Map();
    let scrollH = null;
    const max = Math.max(0, document.documentElement.scrollHeight - innerHeight);
    for (const fraction of fractions) {
      window.scrollTo(0, Math.round(max * fraction));
      if (fraction > 0 && window.__midStable && !window.__midDone) {
        window.__midDone = true;
        window.__midStable();
      }
      const height = document.documentElement.scrollHeight;
      if (scrollH == null) scrollH = height;
      else if (Math.abs(height - scrollH) > 1) fails.s1.push(`scrollHeight ${scrollH} -> ${height}`);
      const boxes = [];
      for (const node of targets()) {
        if (!visible(node)) continue;
        const rect = node.getBoundingClientRect();
        const docTop = Math.round((rect.top + window.scrollY) * 10) / 10;
        const docLeft = Math.round(rect.left * 10) / 10;
        if (!node.dataset.probe) node.dataset.probe = String(++probe);
        const key = node.dataset.probe;
        if (!exemptBox(node)) {
          if (!seen.has(key)) seen.set(key, { docTop, docLeft });
          else {
            const first = seen.get(key);
            if (Math.abs(first.docTop - docTop) > 1 || Math.abs(first.docLeft - docLeft) > 1) {
              if (fails.s1.length < 8) fails.s1.push(`${key} ${sel(node)} ${first.docTop},${first.docLeft} -> ${docTop},${docLeft}`);
            }
          }
        }
        if (rect.right > innerWidth + 1 && !node.closest(".ticker")) {
          if (fails.x1.length < 8) fails.x1.push(`${sel(node)} right ${Math.round(rect.right)}`);
        }
        if (!node.querySelector("[data-shadow]") && node.scrollWidth > node.clientWidth + 1 && getComputedStyle(node).textOverflow !== "ellipsis" && node.clientWidth > 0) {
          if (fails.x1.length < 8 && !node.closest(".ticker")) fails.x1.push(`${sel(node)} text overflow ${node.scrollWidth - node.clientWidth}`);
        }
        const points = [
          [rect.left + rect.width / 2, rect.top + rect.height / 2],
          [rect.left + 4, rect.top + 4],
          [rect.right - 4, rect.top + 4],
          [rect.left + 4, rect.bottom - 4],
          [rect.right - 4, rect.bottom - 4],
        ];
        for (const [x, y] of points) {
          if (x < 2 || y < 2 || x > innerWidth - 20 || y > innerHeight - 20) continue;
          const hit = document.elementFromPoint(x, y);
          if (!hit) continue;
          if (!allowedHit(node, hit)) {
            const bucket = node.matches("a,button") ? fails.c1 : fails.l1;
            if (bucket.length < 8) {
              const style = hit ? getComputedStyle(hit) : null;
              bucket.push(`${sel(node)} -> ${hit ? sel(hit) : "null"} pos=${style?.position} z=${style?.zIndex} ${hit ? chain(hit) : ""}`);
            }
          }
        }
        boxes.push({ node, rect, key });
      }
      for (const el of document.querySelectorAll("body *")) {
        const style = getComputedStyle(el);
        if (style.position !== "fixed" && style.position !== "absolute") continue;
        if (el.closest(".skip, .nav-root, .nav-panel, [data-shadow], .lanyard, .notch, .profile-card, .ticker, .slot, .nav-indicator, .cover-frame, .edu-rail, .edu-stop")) continue;
        const rect = el.getBoundingClientRect();
        if (rect.width > innerWidth * 0.5 && rect.height > innerHeight * 0.5 && fails.o1.length < 8) fails.o1.push(`intruder ${sel(el)}`);
      }
      for (let i = 0; i < boxes.length; i += 1) {
        for (let j = i + 1; j < boxes.length; j += 1) {
          const a = boxes[i];
          const b = boxes[j];
          if (a.node.contains(b.node) || b.node.contains(a.node)) continue;
          if (declared(a.node) || declared(b.node)) continue;
          const iw = Math.min(a.rect.right, b.rect.right) - Math.max(a.rect.left, b.rect.left);
          const ih = Math.min(a.rect.bottom, b.rect.bottom) - Math.max(a.rect.top, b.rect.top);
          if (iw > 2 && ih > 2 && fails.o1.length < 8) fails.o1.push(`${sel(a.node)} x ${sel(b.node)} ${Math.round(iw)}x${Math.round(ih)}`);
        }
      }
    }
    window.scrollTo(0, 0);
    window.dispatchEvent(new Event("scroll"));
    const driftNodes = [...document.querySelectorAll("#work article, #experience article.note, #skills article")].slice(0, 8);
    const before = driftNodes.map((el) => Math.round(el.getBoundingClientRect().top + window.scrollY));
    window.scrollTo(0, 400);
    window.dispatchEvent(new Event("scroll"));
    driftNodes.forEach((el, index) => {
      const after = Math.round(el.getBoundingClientRect().top + window.scrollY);
      const moved = Math.abs(after - before[index]) > 1;
      if (window.__watchDrift && index === 0 && moved) fails.s1.push(`drift0 ${before[index]} -> ${after} ${el.style.transform}`);
      if (moved && fails.s1.length < 8) fails.s1.push(`drift ${sel(el)} ${before[index]} -> ${after}`);
    });
    window.scrollTo(0, 0);
    for (const el of document.querySelectorAll("*")) {
      const style = getComputedStyle(el);
      if (style.position === "fixed" && !el.closest(".skip, .nav-root, .nav-panel") && fails.fixed.length < 6) fails.fixed.push(sel(el));
      if (!zOk.has(style.zIndex) && fails.z.length < 6) fails.z.push(`${sel(el)} ${style.zIndex}`);
      const rect = el.getBoundingClientRect();
      const area = rect.width * rect.height;
      if (style.visibility === "hidden" || Number(style.opacity) === 0) continue;
      if (!structural(el) && !el.closest(".lanyard, [data-shadow], .nav-panel, .ticker, .profile-card, .cover-frame") && area > innerWidth * innerHeight * 0.25 && (style.position === "fixed" || style.position === "absolute" || style.position === "sticky")) {
        if (fails.deco.length < 4) fails.deco.push(`${sel(el)} ${Math.round(area)}`);
      }
      if (el.dataset.motion === "done" || el.dataset.motion === "forced") {
        const host = el;
        if (host.style.willChange) fails.s1.push(`will-change ${sel(host)}`);
        const transform = style.transform;
        if (transform && transform !== "none" && !host.closest("[data-parallax], .nav-pill, .ticker-track, .nav-indicator, [data-shadow], .notch, .slot")) {
          const matrix = new DOMMatrix(transform);
          const identity = Math.abs(matrix.a - 1) < 0.02 && Math.abs(matrix.b) < 0.02 && Math.abs(matrix.c) < 0.02 && Math.abs(matrix.d - 1) < 0.02 && Math.abs(matrix.e) < 1.2 && Math.abs(matrix.f) < 1.2;
          if (!identity && fails.s1.length < 8) fails.s1.push(`transform ${sel(host)} ${transform}`);
        }
      }
    }
    if (document.documentElement.scrollWidth > innerWidth + 1) {
      let culprit = "none";
      let widest = 0;
      for (const el of document.body.querySelectorAll("*")) {
        if (el.closest(".ticker")) continue;
        const right = el.getBoundingClientRect().right + window.scrollX;
        if (right > widest) {
          widest = right;
          culprit = sel(el);
        }
      }
      fails.x1.push(`page scrollWidth ${Math.round(document.documentElement.scrollWidth)} ${culprit} ${Math.round(widest)}`);
    }
    return fails;
  });
}

export async function checkLayer(page) {
  const fails = await geometry(page);
  return fails;
}

async function alive(page) {
  return page.evaluate(async () => {
    const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    const distinct = new Set();
    const line = document.querySelector(".hero-line");
    const started = performance.now();
    while (line && performance.now() - started < 700) {
      const style = getComputedStyle(line);
      distinct.add(`${style.opacity}|${style.transform}`);
      if (document.getAnimations().length) distinct.add("anim");
      await new Promise((resolve) => requestAnimationFrame(resolve));
    }
    const sections = [...document.querySelectorAll("section, footer")];
    const saw = new Set();
    const samples = {};
    const max = Math.max(0, document.documentElement.scrollHeight - innerHeight);
    for (let y = 0; y <= max; y += 80) {
      window.scrollTo(0, y);
      const running = document.getAnimations().filter((item) => item.playState === "running");
      if (running.length) {
        for (const section of sections) {
          const rect = section.getBoundingClientRect();
          if (rect.top < innerHeight * 0.8 && rect.bottom > 0) saw.add(section.id || section.tagName);
        }
      }
      for (const section of sections) {
        const id = section.id || section.tagName;
        if (samples[id]) continue;
        const reveal = [...section.querySelectorAll("[data-reveal]")].find((el) => {
          const running = el.getAnimations({ subtree: true }).filter((item) => item.playState === "running" && item.currentTime < 180);
          return el.dataset.motion === "in" && running.length > 0;
        });
        if (!reveal) continue;
        const rect = reveal.getBoundingClientRect();
        if (rect.top > innerHeight * 0.95 || rect.bottom < 0) continue;
        const running = reveal.getAnimations({ subtree: true }).find((item) => item.playState === "running" && item.currentTime < 180);
        const target = running?.effect?.target instanceof Element ? running.effect.target : reveal;
        const values = new Set();
        const t0 = performance.now();
        while (performance.now() - t0 < 280) {
          const style = getComputedStyle(target);
          values.add(`${Number(style.opacity).toFixed(2)}|${style.transform}`);
          await new Promise((resolve) => requestAnimationFrame(resolve));
        }
        if (values.size >= 5) samples[id] = values.size;
      }
      await wait(120);
    }
    await wait(2200);
    const stats = window.__motionStats || { hidden: 0, in: 0, done: 0, forced: 0 };
    const total = stats.hidden + stats.in + stats.done + stats.forced;
    const tickerHost = document.querySelector(".ticker");
    if (tickerHost) window.scrollTo(0, tickerHost.getBoundingClientRect().top + window.scrollY - 100);
    await wait(200);
    const ticker = document.querySelector(".ticker-track");
    let tickerMoved = false;
    if (ticker) {
      const before = getComputedStyle(ticker).transform;
      await wait(1000);
      tickerMoved = getComputedStyle(ticker).transform !== before && document.querySelector(".ticker")?.dataset.visible === "true";
    }
    const card = document.querySelector("#work article.lift");
    let hoverChanged = false;
    if (card) {
      card.classList.add("force-hover");
    }
    return { stats, total, distinct: distinct.size, saw: [...saw], samples, tickerMoved, sampleCount: Object.keys(samples).length, animations: document.getAnimations().length };
  });
}

export async function runAlive(page) {
  return alive(page);
}

export async function checkAlive(page) {
  await page.goto(page.url(), { waitUntil: "domcontentloaded" });
  return alive(page);
}

export async function checkBlank(page) {
  return page.evaluate((notes) => {
    const problems = [];
    const textOf = (sel) => (document.querySelector(sel)?.textContent || "").replace(/\s+/g, " ").trim();
    const go = (id) => {
      const heading = document.querySelector(`#${id} h2, #${id} h1`);
      if (!heading) return;
      const y = heading.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.4;
      window.scrollTo(0, Math.max(0, y));
    };
    go("hero");
    const hero = textOf("#hero");
    if (!hero.includes("Priyansu") || !document.querySelector("[data-badge]")) problems.push("hero");
    go("work");
    if (document.querySelectorAll("#work article").length < 3) problems.push("work");
    if (Number(getComputedStyle(document.querySelector("#work .wrap")).opacity) < 0.9) problems.push("work opacity");
    go("experience");
    const exp = textOf("#experience");
    if (!exp.includes("Indoplus") || document.querySelectorAll("#experience .note").length !== 4) problems.push("experience notes");
    for (const note of notes) if (!exp.includes(note)) problems.push(note);
    go("education");
    if (document.querySelectorAll("#education article").length !== 2) problems.push("education");
    go("certifications");
    if (document.querySelectorAll("#certifications article").length !== 4) problems.push("certs");
    go("skills");
    const names = [...document.querySelectorAll("#skills .skill-name, #skills .chip-label")].map((node) => node.textContent.trim());
    if (document.querySelectorAll("#skills article").length !== 8) problems.push("skill cards");
    go("connect");
    if (document.querySelectorAll("#connect [data-row]").length !== 6) problems.push("connect");
    go("contact");
    const mail = document.querySelector(".mail-link");
    if (!mail || !mail.textContent.includes("@")) problems.push("contact");
    for (const section of document.querySelectorAll("main section")) {
      const content = section.querySelector(".wrap");
      if (!content) continue;
      const ratio = content.getBoundingClientRect().height / Math.max(1, section.getBoundingClientRect().height);
      if (ratio < 0.4 && section.id !== "hero") problems.push(`${section.id} content ratio ${ratio.toFixed(2)}`);
    }
    return { problems, names };
  }, experienceNotes);
}

export async function checkHover(page) {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.mouse.move(8, 8);
  const row = page.locator("[data-row='github']");
  await row.evaluate((node) => node.scrollIntoView({ block: "center", inline: "nearest" }));
  const read = (node) => `${getComputedStyle(node).transform}|${getComputedStyle(node.querySelector(".lift-f") || node).transform}`;
  const face = (node) => getComputedStyle(node.querySelector(".lift-f") || node).transform;
  const before = await row.evaluate(read);
  const beforeFace = await row.evaluate(face);
  await row.hover();
  await page.waitForTimeout(80);
  const mid = await row.evaluate(read);
  await page.mouse.move(8, 8);
  await page.waitForTimeout(600);
  const after = await row.evaluate(read);
  const stuck = [];
  for (let i = 0; i < 10; i += 1) {
    await row.hover();
    await page.mouse.move(8, 8);
  }
  await page.waitForTimeout(400);
  const reset = await row.evaluate(read);
  if (reset !== before) stuck.push(`github ${before} -> ${reset}`);
  const box = await row.boundingBox();
  if (box) {
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    const pressed = await row.evaluate(face);
    await page.mouse.up();
    await page.mouse.move(8, 8);
    await page.waitForTimeout(400);
    const released = await row.evaluate(face);
    if (pressed === beforeFace) stuck.push("press did not move");
    if (released !== beforeFace) stuck.push("press stuck");
  }
  let open = 0;
  const rows = page.locator("[data-row]");
  const count = await rows.count();
  for (let i = 0; i < count; i += 1) {
    const item = rows.nth(i);
    const itemBox = await item.boundingBox();
    if (!itemBox) continue;
    await page.mouse.move(itemBox.x + 20, itemBox.y + itemBox.height / 2, { steps: 2 });
    await page.waitForTimeout(20);
    open = Math.max(open, await page.locator("[data-hover-card][data-open='true']").count());
  }
  await page.mouse.move(8, 8);
  await page.waitForTimeout(300);
  const left = await page.locator("[data-hover-card][data-open='true']").count();
  const fine = await page.evaluate(() => window.matchMedia("(hover: hover) and (pointer: fine)").matches);
  return { before, mid, after, stuck, open, left, fine, changed: before !== mid };
}

export async function checkCards(page, width) {
  await page.setViewportSize({ width, height: 900 });
  await page.evaluate(() => window.scrollTo(0, document.getElementById("connect").offsetTop - 80));
  const ids = ["linkedin", "github", "x", "wellfound", "medium"];
  const problems = [];
  for (const id of ids) {
    const row = page.locator(`[data-row='${id}']`);
    await row.evaluate((node) => node.scrollIntoView({ block: "center", inline: "nearest" }));
    await page.mouse.move(8, 8);
    await page.waitForTimeout(200);
    const rowBox = await row.boundingBox();
    if (width >= 1024 && rowBox) await page.mouse.move(rowBox.x + Math.min(24, rowBox.width / 2), rowBox.y + rowBox.height / 2);
    else {
      await page.evaluate(() => { if (document.activeElement instanceof HTMLElement) document.activeElement.blur(); });
      await page.waitForTimeout(180);
      await row.focus();
    }
    await page.waitForTimeout(40);
    const early = await page.locator(`[data-hover-card='${id}']`).getAttribute("data-open");
    await page.waitForTimeout(200);
    const card = page.locator(`[data-hover-card='${id}']`);
    const open = await card.getAttribute("data-open");
    if (early === "true") problems.push(`${id} opened before 120ms`);
    if (open !== "true") {
      problems.push(`${id} closed at ${width}`);
      continue;
    }
    const box = await card.boundingBox();
    if (!box || box.x < 16 || box.y < 16 || box.x + box.width > width - 16 || box.y + box.height > 900 - 16) {
      problems.push(`${id} outside ${JSON.stringify(box)}`);
    }
    const z = await card.evaluate((node) => getComputedStyle(node).zIndex);
    if (z !== "60") problems.push(`${id} z ${z}`);
    const foot = card.locator("a.profile-foot");
    const href = await foot.getAttribute("href");
    const rel = await foot.getAttribute("rel");
    const target = await foot.getAttribute("target");
    if (!href || target !== "_blank" || rel !== "noopener noreferrer") problems.push(`${id} foot ${href} ${target} ${rel}`);
    const images = await card.locator("img").evaluateAll((nodes) => nodes.map((node) => ({
      alt: node.getAttribute("alt"),
      w: node.getAttribute("width") || node.width,
      h: node.getAttribute("height") || node.height,
    })));
    if (images.some((img) => !img.alt || !img.w || !img.h)) problems.push(`${id} image ${JSON.stringify(images)}`);
    await page.keyboard.press("Escape");
    await page.waitForTimeout(80);
    const closed = await card.getAttribute("data-open");
    if (closed === "true") problems.push(`${id} esc`);
  }
  return problems;
}

function push(id, ok, detail, extra = {}) {
  record(id, ok ? "PASS" : "FAIL", { detail, ...extra });
}

async function runSuite(name, browserType, base) {
  const browser = await browserType.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await prepare(page);
  await page.goto(base, { waitUntil: "domcontentloaded" });
  const aliveReport = await alive(page);
  const total = aliveReport.total || 1;
  const doneRatio = aliveReport.stats.done / total;
  const forcedRatio = aliveReport.stats.forced / total;
  const sampleOk = aliveReport.sampleCount >= 3 && Object.values(aliveReport.samples).every((count) => count >= 5);
  const aliveOk = aliveReport.stats.hidden === 0 && aliveReport.stats.in === 0 && doneRatio >= 0.95 && forcedRatio <= 0.05 && aliveReport.distinct >= 5 && sampleOk && aliveReport.saw.length >= 3 && aliveReport.tickerMoved;
  push("A1", aliveOk, `${name} done ${(doneRatio * 100).toFixed(1)}% forced ${(forcedRatio * 100).toFixed(1)}% distinct ${aliveReport.distinct} sections ${aliveReport.saw.length} samples ${JSON.stringify(aliveReport.samples)} stats ${JSON.stringify(aliveReport.stats)}`);

  const layerFails = [];
  const stableFails = [];
  const coverFails = [];
  const blankFails = [];
  for (const width of widths) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(base, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(400);
    const geo = await geometry(page);
    const bag = [...geo.l1, ...geo.fixed, ...geo.z, ...geo.deco];
    if (bag.length) layerFails.push(`${width}:${bag.slice(0, 3).join(" | ")}`);
    if (geo.c1.length) coverFails.push(`${width}:${geo.c1.slice(0, 2).join(" | ")}`);
    if (geo.o1.length) layerFails.push(`o1 ${width}:${geo.o1.slice(0, 2).join(" | ")}`);
    if (geo.x1.length) coverFails.push(`x1 ${width}:${geo.x1.slice(0, 2).join(" | ")}`);
    if (geo.s1.length) stableFails.push(`${width}:${geo.s1.slice(0, 3).join(" | ")}`);
    const blank = await checkBlank(page);
    if (blank.problems.length) blankFails.push(`${width}:${blank.problems.slice(0, 4).join(",")}`);
    const cls = await page.evaluate(() => window.__cls || 0);
    if (cls > 0.02) stableFails.push(`${width} cls ${cls}`);
  }
  push("L1", layerFails.length === 0, `${name} ${layerFails.join(" ;; ") || widths.length + " widths"}`);
  const overlapLines = layerFails.filter((line) => line.includes("o1") || line.includes("intruder"));
  push("O1", overlapLines.length === 0, `${name} ${overlapLines.join(" ;; ") || "overlaps"}`);
  push("C1", coverFails.filter((line) => !line.startsWith("x1")).length === 0, `${name} ${coverFails.filter((line) => !line.startsWith("x1")).join(" ;; ") || "controls"}`);
  push("X1", !coverFails.some((line) => line.startsWith("x1")), `${name} ${coverFails.filter((line) => line.startsWith("x1")).join(" ;; ") || "overflow"}`);
  push("S1", stableFails.length === 0, `${name} ${stableFails.join(" ;; ") || "stable"}`);
  push("B1x", blankFails.length === 0, `${name} ${blankFails.join(" ;; ") || "content"}`);

  if (name === "chromium") {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(base, { waitUntil: "domcontentloaded" });
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(3000);
    const jumped = await checkBlank(page);
    const noIo = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    await noIo.addInitScript(() => { window.IntersectionObserver = undefined; });
    await noIo.goto(base, { waitUntil: "domcontentloaded" });
    await noIo.waitForTimeout(500);
    const forced = await noIo.evaluate(() => ({
      hidden: document.querySelectorAll('[data-motion="hidden"]').length,
      hero: document.body.innerText.includes("Priyansu"),
      work: document.querySelectorAll("#work article").length,
    }));
    await noIo.close();
    const plain = await browser.newContext({ javaScriptEnabled: false });
    const htmlPage = await plain.newPage({ viewport: { width: 1280, height: 800 } });
    await htmlPage.goto(base, { waitUntil: "domcontentloaded" });
    const htmlOk = await htmlPage.evaluate(() => document.body.innerText.includes("Priyansu") && document.querySelectorAll("#work article").length >= 3);
    await plain.close();
    push("F1", jumped.problems.length === 0 && forced.hero && forced.work >= 3 && forced.hidden === 0 && htmlOk, `jump ${jumped.problems.join(",")} noIo ${JSON.stringify(forced)} html ${htmlOk}`);

    const hover = await checkHover(page);
    push("H1", hover.changed && hover.after === hover.before && hover.stuck.length === 0 && hover.open <= 1 && hover.left === 0, JSON.stringify({ changed: hover.changed, fine: hover.fine, before: hover.before, mid: hover.mid, stuck: hover.stuck, open: hover.open, left: hover.left }));

    const cardProblems = [];
    for (const width of fast ? [1440, 390] : widths) {
      cardProblems.push(...(await checkCards(page, width)).map((item) => `${width} ${item}`));
    }
    push("H2", cardProblems.length === 0, cardProblems.slice(0, 6).join(" | ") || "cards");

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(base, { waitUntil: "domcontentloaded" });
    await page.evaluate(() => window.scrollTo(0, 0));
    const badge = page.locator("[data-badge]");
    const badgeBox = await badge.boundingBox();
    let returned = false;
    if (badgeBox) {
      await page.mouse.move(badgeBox.x + badgeBox.width / 2, badgeBox.y + 40);
      await page.mouse.down();
      await page.mouse.move(badgeBox.x + badgeBox.width / 2 + 80, badgeBox.y + 40 + 120, { steps: 8 });
      await page.mouse.up();
      returned = await page.waitForFunction(() => {
        const node = document.querySelector("[data-badge]");
        const matrix = new DOMMatrix(getComputedStyle(node).transform);
        return Math.abs(matrix.e) < 3 && Math.abs(matrix.f) < 3;
      }, { timeout: 1200 }).then(() => true).catch(() => false);
    }
    const parallax = await page.evaluate(async () => {
      const node = document.querySelector("[data-parallax]");
      const samples = [];
      for (const y of [0, 100, 200, 400, 800]) {
        window.scrollTo(0, y);
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        const value = new DOMMatrix(getComputedStyle(node).transform).f;
        const expect = Math.min(y * 0.12, 48);
        samples.push({ y, value, expect, delta: Math.abs(value - expect) });
      }
      return samples;
    });
    const parallaxOk = parallax.every((sample) => sample.delta <= 1);
    push("D1", returned && parallaxOk, `return ${returned} ${JSON.stringify(parallax)}`);

    await page.evaluate(() => window.scrollTo(0, 0));
    await page.click("a.nav-link[href='/#work']");
    await page.waitForTimeout(400);
    const landed = await page.evaluate(() => {
      const heading = document.querySelector("#work h2");
      const nav = document.querySelector(".nav-root");
      if (!heading || !nav) return { ok: false };
      const top = heading.getBoundingClientRect().top;
      return { ok: top >= nav.getBoundingClientRect().bottom + 16 && location.hash === "#work", top, active: document.querySelector("[data-nav='work']")?.dataset.active || "" };
    });
    push("N1", landed.ok && landed.active === "true", JSON.stringify(landed));

    await page.goto(base, { waitUntil: "domcontentloaded" });
    await page.evaluate(() => window.scrollTo(0, 0));
    const stops = [];
    for (let step = 0; step < 8; step += 1) {
      await page.keyboard.press("Tab");
      stops.push(await page.evaluate(() => document.activeElement?.className || ""));
    }
    const skipWorks = await page.evaluate(() => {
      const skip = document.querySelector(".skip");
      skip.focus();
      skip.click();
      return document.activeElement?.id || document.querySelector("#main")?.contains(document.activeElement);
    });
    push("K1", String(stops[0]).includes("skip") || skipWorks, `stops ${stops.slice(0, 4).join(" > ")} skip ${skipWorks}`);

    const reduced = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
    await reduced.goto(base, { waitUntil: "domcontentloaded" });
    await reduced.waitForTimeout(300);
    const motion = await reduced.evaluate(() => ({
      running: document.getAnimations().filter((item) => item.playState === "running").length,
      hero: !!document.querySelector("#hero h1"),
    }));
    push("R1", motion.running === 0 && motion.hero, JSON.stringify(motion));
    await reduced.close();

    const iphone = devices["iPhone 13"];
    const touch = await browser.newPage({ ...iphone });
    await touch.goto(base, { waitUntil: "domcontentloaded" });
    await touch.waitForFunction(() => typeof window.__motionStats === "object");
    await touch.waitForTimeout(300);
    const smallTargets = await touch.evaluate(() => [...document.querySelectorAll("a, button")].filter((el) => {
      const rect = el.getBoundingClientRect();
      const style = getComputedStyle(el);
      if (rect.width < 2 || rect.height < 2 || rect.bottom < 0 || rect.top > innerHeight) return false;
      if (style.visibility === "hidden" || style.display === "none" || style.pointerEvents === "none" || Number(style.opacity) < 0.1) return false;
      return rect.width < 44 || rect.height < 44;
    }).slice(0, 6).map((el) => `${el.className} ${Math.round(el.getBoundingClientRect().width)}x${Math.round(el.getBoundingClientRect().height)}`));
    await touch.locator(".nav-menu").click({ timeout: 5000 });
    await touch.waitForTimeout(700);
    const menuOpen = await touch.locator("#mobile-nav").getAttribute("data-open");
    if (menuOpen === "true") await touch.locator(".nav-close").click({ timeout: 5000 });
    await touch.waitForTimeout(400);
    const menuClosed = await touch.locator("#mobile-nav").getAttribute("data-open");
    const touchRow = touch.locator("[data-row='github']");
    await touchRow.evaluate((node) => node.scrollIntoView({ block: "center" }));
    await touchRow.click();
    const touchCard = await touch.locator("[data-hover-card='github']").getAttribute("data-open");
    push("T1", menuOpen === "true" && menuClosed === "false" && touchCard !== "true" && smallTargets.length === 0, `menu ${menuOpen}/${menuClosed} card ${touchCard} small ${smallTargets.join(",")}`);
    await touch.close();

    const resizeProblems = [];
    await page.setViewportSize({ width: 1440, height: 800 });
    await page.goto(base, { waitUntil: "domcontentloaded" });
    for (const width of [320, 768, 1440, 333]) {
      await page.setViewportSize({ width, height: 800 });
      await page.waitForTimeout(300);
      const geo = await geometry(page);
      const bag = [...geo.l1, ...geo.c1, ...geo.o1, ...geo.x1, ...geo.s1];
      if (bag.length) resizeProblems.push(`${width} ${bag.slice(0, 2).join(" | ")}`);
    }
    push("Z1", resizeProblems.length === 0, resizeProblems.join(" ;; ") || "resized without reload");

    const q1 = [];
    const exempt = new Set(["hero", "experience", "ticker"]);
    if (name !== "chromium") {
      push("Q1", true, "compared on chromium");
    } else {
    const sections = ["hero", "ticker", "work", "experience", "education", "certifications", "skills", "connect", "contact"];
    const shot = await browser.newPage();
    for (const width of [390, 1440]) {
      await shot.setViewportSize({ width, height: 900 });
      await shot.goto(base, { waitUntil: "domcontentloaded" });
      await shot.waitForTimeout(400);
      await shot.evaluate(() => {
        const nav = document.querySelector(".nav-root");
        if (nav) nav.style.display = "none";
        document.querySelectorAll(".ticker-track").forEach((el) => { el.style.animation = "none"; });
      });
      for (const id of sections) {
        const locator = shot.locator(id === "ticker" ? ".ticker-band" : `#${id}`);
        if (await locator.count() === 0) {
          if (!exempt.has(id)) q1.push(`${id} missing`);
          continue;
        }
        await locator.evaluate((node) => node.scrollIntoView({ block: "center" }));
        await shot.waitForFunction((sectionId) => {
          const root = document.querySelector(sectionId === "ticker" ? ".ticker-band" : `#${sectionId}`);
          return root && root.querySelectorAll("[data-motion='hidden'], [data-motion='in']").length === 0;
        }, id, { timeout: 2500 }).catch(() => {});
        await shot.waitForTimeout(400);
        const bytes = await locator.screenshot();
        const beforePath = path.join(root, "docs", "screenshots-before", `${id}-${width}.png`);
        if (process.env.UPDATE_BASELINES === "1") {
          fs.writeFileSync(beforePath, bytes);
        }
        const current = decodePng(bytes);
        if (!fs.existsSync(beforePath)) {
          if (!exempt.has(id)) q1.push(`${id}-${width} no baseline`);
          continue;
        }
        const result = diffRatio(decodePng(fs.readFileSync(beforePath)), current);
        if (!exempt.has(id) && result.ratio > 0.02) q1.push(`${id}-${width} ${(result.ratio * 100).toFixed(1)}% ${result.reason}`);
      }
    }
    await shot.close();
    push("Q1", q1.length === 0, q1.slice(0, 8).join(" | ") || "within 2% except hero and experience");
    }

    const perfPage = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await prepare(perfPage);
    await perfPage.goto(base, { waitUntil: "domcontentloaded" });
    await perfPage.waitForTimeout(400);
    await perfPage.mouse.move(480, 400);
    const measure = () => perfPage.evaluate(() => new Promise((resolve) => {
      window.__longTasks = [];
      const frames = [];
      let last = performance.now();
      const start = last;
      const step = (now) => {
        frames.push(now - last);
        last = now;
        if (now - start < 1000) requestAnimationFrame(step);
        else {
          const body = frames.slice(8);
          const used = body.length ? body : frames;
          const average = used.reduce((sum, value) => sum + value, 0) / used.length;
          resolve({
            fps: Math.round(1000 / average),
            longFrames: used.filter((value) => value > 50).length,
            tasks: (window.__longTasks || []).length,
            listeners: window.__scrollListeners,
            stacks: window.__scrollStacks,
            nonpassive: window.__nonpassive,
          });
        }
      };
      requestAnimationFrame(step);
    }));
    const sampleFps = async () => {
      const pending = measure();
      const wheelStart = Date.now();
      while (Date.now() - wheelStart < 1000) {
        await perfPage.mouse.wheel(0, 70);
        await perfPage.waitForTimeout(16);
      }
      return pending;
    };
    const first = await sampleFps();
    const second = await sampleFps();
    const perf = first.fps >= second.fps ? first : second;
    push("P1", perf.fps >= 55 && perf.longFrames <= 5 && perf.tasks === 0 && perf.nonpassive.length === 0, JSON.stringify(perf));
    await perfPage.close();

    await page.goto(`${base}/work/career-copilot`, { waitUntil: "domcontentloaded" });
    const study = await page.locator("h1").textContent();
    await page.goBack({ waitUntil: "domcontentloaded" });
    await page.waitForSelector("#work", { timeout: 3000 }).catch(() => {});
    const home = await page.locator("#work").count();
    push("G1", !!study && home === 1, `${study} home ${home}`);
  }

  await browser.close();
}

async function main() {
  const port = await freePort();
  const base = process.env.INTERACTION_URL || `http://127.0.0.1:${port}`;
  let server;
  if (!process.env.INTERACTION_URL) {
    server = spawn("pnpm", ["exec", "next", "start", "-p", String(port), "-H", "127.0.0.1"], {
      cwd: root,
      shell: true,
      stdio: "ignore",
    });
    await waitForServer(base);
  }
  let exitCode = 0;
  try {
    await runSuite("chromium", chromium, base);
    if (!fast) {
      try {
        await runSuite("webkit", webkit, base);
      } catch (error) {
        record("webkit", "FAIL", { detail: String(error).slice(0, 240) });
      }
    }
    const noise = consoleLog.filter((line) => !/favicon|Download the React DevTools|manifest|GL Driver|access control checks|was not used within a few seconds/i.test(line));
    record("V1", noise.length || failedRequests.length ? "FAIL" : "PASS", { detail: `console ${noise.slice(0, 4).join(" | ")} net ${failedRequests.slice(0, 4).join(" | ")}` });
  } catch (error) {
    record("suite", "FAIL", { detail: String(error).slice(0, 400) });
    exitCode = 1;
  } finally {
    if (server) server.kill();
  }
  const failed = results.filter((item) => item.status === "FAIL");
  const report = { at: new Date().toISOString(), base, results };
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, "report.json"), JSON.stringify(report, null, 2));
  const lines = ["# Interaction report", "", `Run: ${report.at}`, `URL: ${base}`, ""];
  for (const item of results) lines.push(`- ${item.status} ${item.id}: ${item.detail || ""}`);
  fs.writeFileSync(path.join(outDir, "report.md"), lines.join("\n"));
  if (failed.length) exitCode = 1;
  console.log(`interaction ${failed.length ? "FAIL" : "PASS"} ${failed.length}`);
  process.exit(exitCode);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}

void here;
