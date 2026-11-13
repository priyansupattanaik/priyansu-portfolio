// Drives every explicit state machine through real browser events and asserts
// the data-state attributes documented in docs/state-machines.md.
// Usage: node scripts/state-machines-test.mjs [origin]   (default: starts `next start`)
import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { createServer } from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const results = [];
const check = (name, ok, got) => { results.push({ name, ok: !!ok, got }); };

function freePort() {
  return new Promise((res) => { const s = createServer(); s.listen(0, "127.0.0.1", () => { const p = s.address().port; s.close(() => res(p)); }); });
}
async function startServer() {
  const port = await freePort();
  const child = spawn(process.execPath, [path.join(root, "node_modules/next/dist/bin/next"), "start", "-p", String(port), "-H", "127.0.0.1"], { cwd: root, stdio: "pipe" });
  await new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("start timeout")), 30000);
    const on = (b) => { if (/Ready|started|Local:/i.test(b.toString())) { clearTimeout(t); resolve(); } };
    child.stdout.on("data", on); child.stderr.on("data", on);
  });
  return { child, origin: `http://127.0.0.1:${port}` };
}
const attr = (page, sel, name) => page.evaluate(([s, n]) => document.querySelector(s)?.getAttribute(n) ?? null, [sel, name]);
const waitAttr = async (page, sel, name, re, ms = 4000) => {
  const end = Date.now() + ms; let v = null;
  while (Date.now() < end) { v = await attr(page, sel, name); if (re.test(String(v))) return v; await page.waitForTimeout(50); }
  return v;
};

const server = process.argv[2] ? null : await startServer();
const origin = process.argv[2] || server.origin;
const browser = await chromium.launch({ executablePath: process.env.CHROME || "/usr/bin/google-chrome", args: ["--no-sandbox"], headless: true });
try {
  // Desktop
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript(() => { const raf = window.requestAnimationFrame.bind(window); window.__raf = 0; window.requestAnimationFrame = (cb) => raf((t) => { window.__raf++; cb(t); }); });
  const page = await ctx.newPage();
  const errors = []; page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(origin + "/", { waitUntil: "networkidle" });
  await page.mouse.move(5, 895);

  check("theme source starts as system", (await attr(page, "html", "data-theme-source")) === "system", await attr(page, "html", "data-theme-source"));
  check("nav menu closed", (await attr(page, ".nav-root", "data-menu")) === "closed");
  check("badge idle", (await attr(page, "[data-badge]", "data-state")) === "idle");
  check("connect cards closed", (await attr(page, ".connect-grid", "data-state")) === "closed");
  check("certs paused offscreen at top", /paused/.test(await attr(page, ".certs-scroll", "data-state")) && /offscreen/.test(await attr(page, ".certs-scroll", "data-holds")), [await attr(page, ".certs-scroll", "data-state"), await attr(page, ".certs-scroll", "data-holds")]);
  check("lanyard settles asleep", (await waitAttr(page, "[data-lanyard]", "data-state", /^asleep$/, 6000)) === "asleep", await attr(page, "[data-lanyard]", "data-state"));
  const rafIdle = await page.evaluate(async () => { const a = window.__raf; await new Promise((r) => setTimeout(r, 1500)); return window.__raf - a; });
  check("no rAF work at rest (top of page)", rafIdle <= 2, rafIdle);

  // badge drag + escape
  const bb = await page.locator("[data-badge]").boundingBox();
  const cx = bb.x + bb.width / 2, cy = bb.y + bb.height / 2;
  await page.mouse.move(cx, cy); await page.mouse.down(); await page.mouse.move(cx + 30, cy + 30, { steps: 4 });
  check("badge dragging", (await attr(page, "[data-badge]", "data-state")) === "dragging");
  check("lanyard running while dragged", (await attr(page, "[data-lanyard]", "data-state")) === "running");
  await page.mouse.up();
  check("badge springing after release", (await attr(page, "[data-badge]", "data-state")) === "springing");
  check("badge idle after spring", (await waitAttr(page, "[data-badge]", "data-state", /^idle$/)) === "idle");
  await page.mouse.move(cx, cy); await page.mouse.down(); await page.mouse.move(cx + 30, cy + 30, { steps: 4 });
  await page.keyboard.press("Escape");
  await page.mouse.move(cx + 60, cy + 50, { steps: 4 });
  const afterEsc = await page.evaluate(() => [document.querySelector("[data-badge]").dataset.state, document.querySelector("[data-badge]").style.transform || "none"]);
  check("escape ends a pointer drag (no further movement)", afterEsc[0] === "idle" && afterEsc[1] === "none", afterEsc);
  await page.mouse.up();
  await page.locator("[data-badge]").focus();
  await page.keyboard.down("ArrowRight");
  check("badge nudging on arrow key", (await attr(page, "[data-badge]", "data-state")) === "nudging");
  await page.keyboard.up("ArrowRight");
  check("badge springs home after nudge", /springing|idle/.test(await attr(page, "[data-badge]", "data-state")));
  check("badge idle after nudge", (await waitAttr(page, "[data-badge]", "data-state", /^idle$/)) === "idle");
  await page.mouse.move(5, 895);

  // certs strip
  await page.evaluate(() => document.getElementById("certifications").scrollIntoView({ behavior: "instant", block: "center" }));
  check("certs running when visible", (await waitAttr(page, ".certs-scroll", "data-state", /^running$/)) === "running", await attr(page, ".certs-scroll", "data-holds"));
  const strip = await page.locator(".certs-scroll").boundingBox();
  await page.mouse.move(strip.x + 200, strip.y + strip.height / 2);
  check("certs paused on hover", (await waitAttr(page, ".certs-scroll", "data-holds", /hover/)) === "hover");
  await page.mouse.move(5, 895);
  check("certs resume after leave", (await waitAttr(page, ".certs-scroll", "data-state", /^running$/)) === "running");
  await page.locator(".cert-nav").last().click({ force: true });
  await page.mouse.move(5, 895);
  check("certs held after arrow click", /interact/.test(await waitAttr(page, ".certs-scroll", "data-holds", /interact/)));
  check("certs resume after hold expires", (await waitAttr(page, ".certs-scroll", "data-state", /^running$/, 5000)) === "running");
  await page.evaluate(() => window.scrollTo(0, 0));
  check("certs paused offscreen again", /offscreen/.test(await waitAttr(page, ".certs-scroll", "data-holds", /offscreen/)));

  // connect hover cards
  await page.evaluate(() => document.getElementById("connect").scrollIntoView({ behavior: "instant", block: "center" }));
  await page.waitForTimeout(400);
  const row = page.locator("a.connect-row[aria-describedby]").first();
  const id = await row.getAttribute("data-row");
  await row.hover();
  check("card opening/open on hover", new RegExp(`^(opening|open):${id}$`).test(await attr(page, ".connect-grid", "data-state")), await attr(page, ".connect-grid", "data-state"));
  check("card open", (await waitAttr(page, ".connect-grid", "data-state", new RegExp(`^open:${id}$`))) === `open:${id}`);
  check("card visible when open", (await attr(page, `[data-hover-card="${id}"]`, "data-open")) === "true");
  await page.keyboard.press("Escape");
  check("escape closes card", (await attr(page, ".connect-grid", "data-state")) === "closed");
  await row.hover(); await waitAttr(page, ".connect-grid", "data-state", /^open:/);
  await page.mouse.move(5, 5);
  check("card closes after leave", (await waitAttr(page, ".connect-grid", "data-state", /^closed$/)) === "closed");

  // theme toggle + nav hide
  await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(300);
  await page.locator(".nav-theme").click();
  check(
    "toggle stores the theme",
    (await waitAttr(page, "html", "data-theme-source", /^stored$/)) === "stored" &&
      (await waitAttr(page, "html", "data-theme", /^dark$/)) === "dark",
  );
  for (let i = 0; i < 8; i++) { await page.mouse.wheel(0, 200); await page.waitForTimeout(60); }
  const navTop = await page.evaluate(() => document.querySelector(".nav-root").getBoundingClientRect().top);
  check("nav stays on screen while scrolling down", navTop >= 0 && navTop < 80, navTop);
  check("nav is not hidden", (await attr(page, ".nav-root", "data-hidden")) === null);
  await page.mouse.wheel(0, -300);
  const navTopUp = await page.evaluate(() => document.querySelector(".nav-root").getBoundingClientRect().top);
  check("nav stays on screen while scrolling up", navTopUp >= 0 && navTopUp < 80, navTopUp);
  check("no page errors (desktop)", errors.length === 0, errors);
  await ctx.close();

  // Mobile
  const m = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const mp = await m.newPage();
  await mp.goto(origin + "/", { waitUntil: "networkidle" });
  check("lanyard inactive below 1024", (await waitAttr(mp, "[data-lanyard]", "data-state", /^inactive$/)) === "inactive", await attr(mp, "[data-lanyard]", "data-state"));
  await mp.locator(".nav-menu").click();
  check("menu open", (await attr(mp, ".nav-root", "data-menu")) === "open" && (await attr(mp, "#mobile-nav", "data-open")) === "true");
  await mp.keyboard.press("Escape");
  check("menu closed by escape", (await attr(mp, ".nav-root", "data-menu")) === "closed");
  await m.close();

  // Reduced motion
  const r = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const rp = await r.newPage();
  await rp.goto(origin + "/", { waitUntil: "networkidle" });
  check("certs static under reduced motion", (await attr(rp, ".certs-scroll", "data-state")) === "static");
  check("lanyard static under reduced motion", (await waitAttr(rp, "[data-lanyard]", "data-state", /^static$/)) === "static", await attr(rp, "[data-lanyard]", "data-state"));
  await r.close();
} finally {
  await browser.close();
  server?.child.kill();
}
for (const c of results) console.log(`${c.ok ? "PASS" : "FAIL"} ${c.name}${c.ok ? "" : "  got=" + JSON.stringify(c.got)}`);
const failed = results.filter((c) => !c.ok).length;
console.log(`TOTAL ${results.length} FAILED ${failed}`);
process.exit(failed ? 1 : 0);
