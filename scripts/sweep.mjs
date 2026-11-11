import { createServer } from "node:net";
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
const root = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const ev = path.join(root, "docs/evidence");
mkdirSync(ev, { recursive: true });
const WIDTHS = [320, 390, 768, 1024, 1440, 1920];
const STAR = [280, ...WIDTHS];
const ROUTES = ["/", "/work/career-copilot", "/work/vision-guard-ai"];
const PALETTE = ["#E9EDF3","#DDE3EC","#FFFFFF","#0B0D12","#4A5262","#5C6474","#2F4BFF","#A8DCFF","#9FF0D2","#C9C4FF"];
const ALLOWED = new Set(["Email me","GitHub","Resume","Repo","Live","Copy","Copied","Try again","Say hello.","Skip to content","Next project","Problem","What I built","Stack","Links","Open menu","Close menu","Close","Menu","X","Work","Experience","Education","Certifications","Skills","Connect","Contact"]);
function contentStrings() {
  const out = new Set(ALLOWED);
  for (const f of readdirSync(path.join(root, "src/content"))) {
    const t = readFileSync(path.join(root, "src/content", f), "utf8");
    for (const m of t.matchAll(/["'`]([^"'`\\]{1,160})["'`]/g)) out.add(m[1].trim());
  }
  try { for (const m of readFileSync(path.join(root, "src/lib/sections.ts"), "utf8").matchAll(/label:\s*"([^"]+)"/g)) out.add(m[1]); } catch {}
  return [...out];
}
function freePort() {
  return new Promise((res) => { const s = createServer(); s.listen(0, "127.0.0.1", () => { const p = s.address().port; s.close(() => res(p)); }); });
}
async function startServer() {
  const port = await freePort();
  const bin = path.join(root, "node_modules/next/dist/bin/next");
  const child = spawn(process.execPath, [bin, "start", "-p", String(port), "-H", "127.0.0.1"], { cwd: root, stdio: "pipe" });
  await new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("start timeout")), 30000);
    const on = (buf) => { if (/Ready|started|Local:/i.test(buf.toString())) { clearTimeout(t); resolve(); } };
    child.stdout.on("data", on); child.stderr.on("data", on);
    child.on("exit", (c) => { clearTimeout(t); reject(new Error("next start exited " + c)); });
  });
  return { child, origin: `http://127.0.0.1:${port}` };
}
async function slowScroll(page) {
  await page.evaluate(async () => {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const h = document.scrollingElement?.scrollHeight || document.body.scrollHeight;
    for (let y = 0; y <= h; y += 80) { window.scrollTo(0, y); await wait(100); }
    window.scrollTo(0, h); await wait(400);
  });
}
const checks = Object.fromEntries(["C1","C2","C3","C4","C5","C6","C7","C8","C9","C10","C11","C12"].map((id) => [id, []]));
function fail(id, sel, width, note) { checks[id].push({ sel, width, note }); }
async function run() {
  const { child, origin } = await startServer();
  const browser = await chromium.launch({ executablePath: process.env.CHROME || "/usr/bin/google-chrome", args: ["--no-sandbox","--disable-dev-shm-usage"], headless: true });
  const allowed = contentStrings();
  const results = { captions: [], links: [] };
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const cons = [], net = [];
    page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") cons.push({ type: m.type(), text: m.text() }); });
    page.on("pageerror", (e) => cons.push({ type: "error", text: e.message }));
    page.on("response", (r) => { if (r.status() >= 400) net.push({ url: r.url(), status: r.status() }); });
    page.on("requestfailed", (r) => net.push({ url: r.url(), status: "fail" }));
    for (const route of ROUTES) { await page.goto(origin + route, { waitUntil: "networkidle", timeout: 60000 }); await slowScroll(page); }
    for (const c of cons.slice(0, 8)) fail("C1", c.type, 0, c.text.slice(0, 160));
    for (const n of net.slice(0, 8)) fail("C1", n.url, 0, String(n.status));
    await page.goto(origin + "/", { waitUntil: "networkidle", timeout: 60000 });
    results.captions = await page.evaluate(() => [...document.querySelectorAll(".project .caption")].map((el) => el.textContent.trim()));
    writeFileSync(path.join(ev, "captions.txt"), results.captions.join("\n") + "\n");
    const unique = [...new Set(await page.evaluate(() => [...document.querySelectorAll('a[href^="http"]')].map((a) => a.href)))];
    for (const href of unique) {
      let st = "unverified";
      try {
        let r = await fetch(href, { method: "HEAD", redirect: "follow", signal: AbortSignal.timeout(8000) });
        if (r.status === 405 || r.status === 501) r = await fetch(href, { method: "GET", redirect: "follow", signal: AbortSignal.timeout(8000) });
        st = r.status >= 400 ? "error:" + r.status : "resolves";
      } catch {
        try { const r = await fetch(href, { method: "GET", redirect: "follow", signal: AbortSignal.timeout(8000) }); st = r.status >= 400 ? "error:" + r.status : "resolves"; }
        catch { st = "dropped"; }
      }
      if (/^error:(403|404|999|429|401|503)$/.test(st) && /linkedin\.com|medium\.com|x\.com|twitter\.com/.test(href)) st = "unverified:" + st;
      results.links.push({ href, st });
      if (!(st === "resolves" || st.startsWith("unverified"))) fail("C12", href, 0, st);
    }
    for (const w of STAR) {
      await page.setViewportSize({ width: w, height: w <= 390 ? 844 : 900 });
      await page.goto(origin + "/", { waitUntil: "networkidle", timeout: 60000 });
      await slowScroll(page);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(200);
      const geo = await page.evaluate(pageChecks, { palette: PALETTE, allowed, w });
      for (const f of geo.fails) fail(f.id, f.sel, w, f.note);
      if (WIDTHS.includes(w)) {
        const h = geo.scrollHeight;
        for (const p of [0, 50, 100]) { await page.evaluate((p) => { const m = document.documentElement.scrollHeight - innerHeight; window.scrollTo(0, p === 0 ? 0 : p === 100 ? m : m * 0.5); }, p); await page.waitForTimeout(120); }
        const h2 = await page.evaluate(() => document.documentElement.scrollHeight);
        if (Math.abs(h2 - h) > 1) fail("C8", "scrollHeight", w, h + "->" + h2);
      }
    }
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(origin + "/", { waitUntil: "networkidle", timeout: 60000 });
    await slowScroll(page);
    await page.evaluate(() => window.scrollTo(0, 0));
    for (const f of await page.evaluate(a11yChecks)) fail(f.id, f.sel, 1440, f.note);
    await interact(page, 1440, origin);
    await interact(page, 1024, origin);
    await interactMobile(page, 390, origin);
    await reducedMotion(page, origin);
  } finally { await browser.close(); child.kill("SIGTERM"); }
  writeFileSync(path.join(ev, "sweep.json"), JSON.stringify({ checks, captions: results.captions, links: results.links }));
  let failed = 0;
  for (const id of Object.keys(checks)) {
    const arr = checks[id], n = arr.length; failed += n;
    const sample = arr.slice(0, 3).map((x) => `${x.sel}@${x.width}`).join("; ");
    console.log(`${id} ${n ? "FAIL " + n : "PASS"}${sample ? " " + sample : ""}`);
  }
  console.log("TOTAL " + failed);
  process.exit(failed ? 1 : 0);
}
function pageChecks({ palette, allowed }) {
  const fails = [];
  const vis = (el) => { const s = getComputedStyle(el); if (s.display === "none" || s.visibility === "hidden" || Number(s.opacity) === 0) return false; if (s.clipPath && /inset\(50%\)/.test(s.clipPath)) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const hex = (c) => { if (!c || c === "transparent" || c === "rgba(0, 0, 0, 0)") return "transparent"; const m = c.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/); if (!m) return c; const a = c.startsWith("rgba") ? Number((c.match(/,\s*([0-9.]+)\)$/) || [1, 1])[1]) : 1; return a === 0 ? "transparent" : "#" + [m[1], m[2], m[3]].map((n) => Number(n).toString(16).padStart(2, "0")).join("").toUpperCase(); };
  const inPal = (c) => { const h = hex(c); return h === "transparent" || palette.includes(h); };
  const sel = (el) => el.id ? "#" + el.id : el.tagName.toLowerCase() + (typeof el.className === "string" && el.className.trim() ? "." + el.className.trim().split(/\s+/).slice(0, 2).join(".") : "");
  const doc = document.documentElement;
  if (doc.scrollWidth - doc.clientWidth > 1) fails.push({ id: "C2", sel: "html", note: "scrollWidth " + doc.scrollWidth });
  for (const el of document.querySelectorAll("body *")) {
    if (!vis(el) || el.closest(".ticker, .ticker-band, .ticker-track")) continue;
    const r = el.getBoundingClientRect();
    if (r.width > doc.clientWidth + 1) fails.push({ id: "C2", sel: sel(el), note: "w=" + Math.round(r.width) });
  }
  for (const el of document.querySelectorAll("p,h1,h2,h3,h4,li,span,a,button,td,label")) {
    if (!vis(el) || el.closest(".ticker-track") || el.matches(".lift,a.lift,button.lift") || el.querySelector("[data-shadow]")) continue;
    const s = getComputedStyle(el);
    if (s.textOverflow === "ellipsis" || /hidden/.test(s.overflow + s.overflowX)) continue;
    if (el.scrollWidth > el.clientWidth + 1) fails.push({ id: "C2", sel: sel(el), note: "text overflow" });
  }
  const kinds = "p,h1,h2,h3,h4,li,span,a,button,img,article,[data-skill-group],.skill-tile,.skill-chip,.ticket,.edu-card,.project,.connect-row,.mark-tile,[data-exp-tile]";
  const boxes = [...document.querySelectorAll(kinds)].filter(vis).map((el) => ({ el, r: el.getBoundingClientRect() }));
  const ov = (a, b) => { const x = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)); const y = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)); return x > 2 && y > 2; };
  const cover = (el) => el.closest("nav,.nav-root,[data-shadow],.lanyard,[data-badge],.hero-cluster,.profile-card,.skip,[data-decor]");
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const A = boxes[i], B = boxes[j];
    if (A.el.contains(B.el) || B.el.contains(A.el) || cover(A.el) || cover(B.el)) continue;
    if (ov(A.r, B.r)) fails.push({ id: "C3", sel: sel(A.el) + " x " + sel(B.el), note: "overlap" });
  }
  for (const el of document.querySelectorAll("a,button,input,[tabindex]:not([tabindex='-1'])")) {
    if (!vis(el) || (el.classList.contains("skip") && document.activeElement !== el)) continue;
    const r = el.getBoundingClientRect();
    const pts = [[r.left + r.width / 2, r.top + r.height / 2],[r.left + 4, r.top + 4],[r.right - 4, r.top + 4],[r.left + 4, r.bottom - 4],[r.right - 4, r.bottom - 4]];
    for (const [x, y] of pts) {
      if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) continue;
      const hit = document.elementFromPoint(x, y);
      if (!hit || el === hit || el.contains(hit) || hit.contains(el) || cover(hit)) continue;
      fails.push({ id: "C3", sel: sel(el), note: "covered" }); break;
    }
  }
  const need = [[".hero-name","hero text"],["[data-badge]","badge"],["article.project,.project","projects",3],["#experience .card,#experience .lift","experience",1],["[data-exp-tile]","exp tiles",4],["#education article,.edu-card","education",2],["#certifications .ticket","certs",4],["#skills [data-skill-group]","skills",8],["#connect [data-row],#connect .connect-row","connect",6],["#contact .contact-card,#contact .contact-face","contact",1]];
  for (const [q, name, n] of need) { const els = [...document.querySelectorAll(q)].filter(vis); if (n ? els.length < n : !els.length) fails.push({ id: "C4", sel: q, note: name + " " + els.length + (n ? "<" + n : "") }); }
  for (const img of document.querySelectorAll("img")) { const r = img.getBoundingClientRect(); if (vis(img) && (!img.complete || img.naturalWidth <= 0 || r.width < 1 || r.height < 1)) fails.push({ id: "C4", sel: sel(img), note: "empty img" }); }
  for (const frame of document.querySelectorAll(".cover-shot,[data-media]")) { const img = frame.querySelector("img,canvas,svg,video"); if (vis(frame) && frame.getBoundingClientRect().height > 8 && (!img || (img.tagName === "IMG" && (!img.complete || !img.naturalWidth)))) fails.push({ id: "C4", sel: sel(frame), note: "empty media" }); }
  for (const sec of document.querySelectorAll("section")) { const r = sec.getBoundingClientRect(), ir = (sec.querySelector(".wrap,.hero-grid") || sec).getBoundingClientRect(); if (r.height > 80 && ir.height < r.height * 0.4) fails.push({ id: "C4", sel: "#" + (sec.id || sel(sec)), note: "content <40%" }); }
  for (const sh of document.querySelectorAll("[data-shadow]")) { const card = sh.parentElement; if (!card) continue; if (!(card.classList.contains("lift") || card.classList.contains("badge") || card.classList.contains("profile-card") || card.hasAttribute("data-r"))) fails.push({ id: "C5", sel: sel(sh), note: "shadow parent " + String(card.className).slice(0, 40) }); const cr = card.getBoundingClientRect(), sr = sh.getBoundingClientRect(); if (Math.abs(sr.width - cr.width) > 2 || Math.abs(sr.height - cr.height) > 2) fails.push({ id: "C5", sel: sel(card), note: "shadow size" }); }
  const rows = new Map();
  for (const el of document.querySelectorAll(".bento > *, .skill-grid > *, .certs > *, .study-grid > *")) { if (!vis(el)) continue; const r = el.getBoundingClientRect(); const k = Math.round(r.top / 4); const a = rows.get(k) || []; a.push(r.height); rows.set(k, a); }
  for (const a of rows.values()) { if (a.length > 1 && Math.max(...a) - Math.min(...a) > 1) fails.push({ id: "C5", sel: "grid-row", note: "unequal heights" }); }
  for (const card of document.querySelectorAll("article.lift,.contact-card,.edu-card,.project,.ticket")) { if (!vis(card)) continue; const r = card.getBoundingClientRect(); const hit = document.elementFromPoint(r.left + r.width / 2, r.bottom + 16); if (hit && hex(getComputedStyle(hit).backgroundColor) === "#0B0D12" && !hit.closest("[data-shadow]")) fails.push({ id: "C5", sel: sel(card), note: "ink below" }); }
  for (const el of document.querySelectorAll("body *")) { if (!vis(el) || el.matches("[data-decor],[data-slot],.bar,.ticker-sq,.punch,.skip") || el.closest("[data-decor],.hero-cluster,.lanyard,.skip,.nav-mark,svg")) continue; const r = el.getBoundingClientRect(); if (r.width < 6 && r.height < 6) fails.push({ id: "C6", sel: sel(el), note: "tiny" }); }
  const paint = ["color","backgroundColor","borderTopColor","borderRightColor","borderBottomColor","borderLeftColor","outlineColor"];
  const svgPaint = new Set(["path","rect","circle","ellipse","line","polyline","polygon","text","g","svg","use"]);
  for (const el of document.querySelectorAll("body *")) {
    if (!vis(el) || el.closest(".profile-card,[data-profile]")) continue;
    const s = getComputedStyle(el);
    const props = svgPaint.has(el.tagName.toLowerCase()) ? paint.concat(["fill","stroke"]) : paint;
    for (const p of props) { const c = s[p]; if (!c || c === "none" || String(c).startsWith("url(")) continue; if (!inPal(c)) fails.push({ id: "C6", sel: sel(el), note: p + "=" + c }); }
  }
  const allowedLc = allowed.map((a) => a.toLowerCase());
  const okText = (t) => allowed.includes(t) || allowedLc.includes(t.toLowerCase()) || /^Copyright /i.test(t) || /^\d{2} \/ [A-Z& ]+$/.test(t) || /^\d{2}$/.test(t);
  const odd = []; const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) { const node = walk.currentNode; const t = node.textContent.replace(/\s+/g, " ").trim(); if (!t) continue; const el = node.parentElement; if (!el || !vis(el) || el.closest(".sr-only,[aria-hidden='true'],.skip")) continue; const joined = el.closest("a,p,h1,h2,h3,li,button,span")?.textContent.replace(/\s+/g, " ").trim() || t; if (!(okText(t) || okText(joined))) odd.push(t); }
  for (const t of [...new Set(odd)].slice(0, 12)) fails.push({ id: "C7", sel: "text", note: t });
  const tokenZ = new Set(["-1","0","1","2","50","60","100"]);
  for (const el of document.querySelectorAll("body *")) { const z = getComputedStyle(el).zIndex; if (z !== "auto" && !tokenZ.has(z)) fails.push({ id: "C8", sel: sel(el), note: "z=" + z }); }
  const st = window.__motionStats; if (st) { const tot = st.hidden + st.in + st.done + st.forced; if (tot && st.done / tot < 0.95) fails.push({ id: "C8", sel: "__motionStats", note: "done " + st.done + "/" + tot }); if (tot && st.forced / tot > 0.05) fails.push({ id: "C8", sel: "__motionStats", note: "forced " + st.forced }); if (st.hidden) fails.push({ id: "C8", sel: "[data-motion=hidden]", note: "hidden=" + st.hidden }); }
  return { fails, scrollHeight: doc.scrollHeight, odd: [...new Set(odd)], stats: st || null };
}
function a11yChecks() {
  const fails = [];
  for (const img of document.querySelectorAll("img")) if (img.getAttribute("alt") == null) fails.push({ id: "C11", sel: "img", note: "no alt" });
  const name = (el) => (el.getAttribute("aria-label") || el.textContent || "").replace(/\s+/g, " ").trim();
  for (const el of document.querySelectorAll("a,button")) if (!name(el)) fails.push({ id: "C11", sel: el.tagName, note: "no name" });
  if (!document.documentElement.lang) fails.push({ id: "C11", sel: "html", note: "no lang" });
  if (document.querySelectorAll("h1").length !== 1) fails.push({ id: "C11", sel: "h1", note: "count" });
  const hs = [...document.querySelectorAll("h1,h2,h3,h4,h5,h6")].map((h) => Number(h.tagName[1]));
  for (let i = 1; i < hs.length; i++) if (hs[i] > hs[i - 1] + 1) fails.push({ id: "C11", sel: "h" + hs[i], note: "skip level" });
  const lum = (hex) => { const n = (c) => { const v = c / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * n(parseInt(hex.slice(1, 3), 16)) + 0.7152 * n(parseInt(hex.slice(3, 5), 16)) + 0.0722 * n(parseInt(hex.slice(5, 7), 16)); };
  const toHex = (c) => { const m = String(c).match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([0-9.]+))?\)/); if (!m) return null; const a = m[4] == null ? 1 : Number(m[4]); if (a < 0.99) return null; return "#" + [m[1], m[2], m[3]].map((x) => Number(x).toString(16).padStart(2, "0")).join(""); };
  const ratio = (a, b) => { const L1 = lum(a), L2 = lum(b); const [hi, lo] = L1 > L2 ? [L1, L2] : [L2, L1]; return (hi + 0.05) / (lo + 0.05); };
  for (const el of document.querySelectorAll("p,h1,h2,h3,h4,li,span,a,button,label")) {
    const s = getComputedStyle(el); if (s.display === "none" || Number(s.opacity) === 0 || el.closest("[aria-hidden='true'],[data-shadow],.sr-only,.profile-card,[inert]")) continue;
    if (![...el.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim())) continue;
    const fg = toHex(s.color); let bg = toHex(s.backgroundColor), n = el;
    while (n) { const raw = getComputedStyle(n).backgroundColor; const hx = toHex(raw); if (hx && raw !== "rgba(0, 0, 0, 0)" && raw !== "transparent") { bg = hx; break; } n = n.parentElement; }
    if (!fg || !bg) continue;
    const fs = parseFloat(s.fontSize), bold = parseInt(s.fontWeight, 10) >= 700, need = fs >= 24 || (fs >= 18.66 && bold) ? 3 : 4.5;
    if (ratio(fg, bg) < need) fails.push({ id: "C11", sel: el.tagName, note: fg + "/" + bg });
  }
  return fails;
}
async function interact(page, w, origin) {
  await page.setViewportSize({ width: w, height: 900 });
  await page.goto(origin + "/", { waitUntil: "networkidle", timeout: 60000 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.keyboard.press("Tab");
  const focused = await page.evaluate(() => document.activeElement?.className || document.activeElement?.tagName);
  if (!/skip/i.test(String(focused))) fail("C9", "skip", w, "tab start " + focused);
  const badge = page.locator("[data-badge]").first();
  if (await badge.count()) {
    const box = await badge.boundingBox();
    if (box) {
      const cx = box.x + box.width / 2, cy = box.y + box.height / 2;
      const attach = () => page.evaluate(() => {
        const slot = document.getElementById("badge-slot");
        const end = document.querySelector(".lanyard-end");
        if (!slot || !end) return { ok: false, note: "missing" };
        const s = slot.getBoundingClientRect();
        const e = end.getBoundingClientRect();
        const dx = (e.left + e.width / 2) - (s.left + s.width / 2);
        const dy = (e.top + e.height / 2) - (s.top + s.height / 2);
        const dist = Math.hypot(dx, dy);
        return { ok: dist <= 2, note: dist.toFixed(2) };
      });
      await page.mouse.move(cx, cy); await page.mouse.down(); await page.mouse.move(cx + 80, cy + 120, { steps: 8 });
      if (w >= 1024) {
        await page.waitForTimeout(80);
        const mid = await attach();
        if (!mid.ok) fail("C9", ".lanyard-end", w, "mid-drag attach " + mid.note);
      }
      await page.mouse.up(); await page.waitForTimeout(1200);
      const back = await page.evaluate(() => { const r = document.querySelector("[data-badge]")?.getBoundingClientRect(); const d = document.querySelector(".badge-drop")?.getBoundingClientRect(); return { dx: r && d ? Math.abs(r.left - d.left) : 99, dy: r && d ? Math.abs(r.top - d.top) : 99 }; });
      if (back.dx > 8 || back.dy > 8) fail("C9", "[data-badge]", w, `spring ${back.dx.toFixed(1)},${back.dy.toFixed(1)}`);
      if (w >= 1024) {
        const rest = await attach();
        if (!rest.ok) fail("C9", ".lanyard-end", w, "rest attach " + rest.note);
      }
    }
  }
  if (w >= 1024 && await page.locator("[data-row]").count()) {
    await page.locator("[data-row]").nth(0).hover(); await page.waitForTimeout(300);
    const open = await page.locator("[data-open='true']").count();
    if (open > 1) fail("C9", ".profile-card", w, "open=" + open);
    if (open === 1) {
      const inside = await page.evaluate(() => { const c = document.querySelector("[data-open='true']"); if (!c) return "missing"; const r = c.getBoundingClientRect(); return (r.left < 16 || r.top < 16 || r.right > innerWidth - 16 || r.bottom > innerHeight - 16) ? "out" : "ok"; });
      if (inside !== "ok") fail("C9", ".profile-card", w, inside);
      await page.keyboard.press("Escape"); await page.waitForTimeout(150);
    }
  }
  // The nav hides on scroll-down and collapses into a menu below 1024px: reveal it first.
  await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(400);
  if (!(await page.locator('.nav-links a[data-nav="work"]').isVisible()) && await page.locator(".nav-menu").isVisible()) { await page.locator(".nav-menu").click(); await page.waitForTimeout(400); }
  const workLink = page.locator('a[href="#work"]:visible, a[href="/#work"]:visible').first();
  if (await workLink.count()) {
    await workLink.click(); await page.waitForTimeout(400);
    const gap = await page.evaluate(() => { const nav = document.querySelector(".nav-root, header"); const h = document.querySelector("#work h2, #work .section-title"); return nav && h ? h.getBoundingClientRect().top - nav.getBoundingClientRect().bottom : 99; });
    if (gap < 16) fail("C9", "#work h2", w, "nav gap " + gap);
  }
}
async function interactMobile(page, w, origin) {
  const ctx = await page.context().browser().newContext({ viewport: { width: w, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3, userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1" });
  page = await ctx.newPage();
  await page.goto(origin + "/", { waitUntil: "networkidle", timeout: 60000 });
  const small = await page.evaluate(() => [...document.querySelectorAll("a,button")].filter((el) => { const s = getComputedStyle(el); const w = el.offsetWidth, h = el.offsetHeight; return s.display !== "none" && s.visibility !== "hidden" && !el.classList.contains("skip") && w > 0 && h > 0 && (w < 44 || h < 44); }).slice(0, 8).map((el) => ({ sel: String(el.className || el.tagName).slice(0, 40), w: el.offsetWidth, h: el.offsetHeight })));
  for (const b of small) fail("C10", b.sel, w, b.w + "x" + b.h);
  const menu = page.locator(".nav-menu, button[aria-label='Open menu']").first();
  if (await menu.count()) { await menu.click(); await page.waitForTimeout(200); const opened = await page.locator(".nav-panel, [aria-label='Mobile navigation']").isVisible().catch(() => false); if (opened) { await page.keyboard.press("Escape"); await page.waitForTimeout(150); } else fail("C9", ".nav-menu", w, "menu did not open"); }
  await ctx.close();
}
async function reducedMotion(page, origin) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(origin + "/", { waitUntil: "networkidle", timeout: 60000 });
  await page.waitForTimeout(400);
  const rm = await page.evaluate(() => ({ running: document.getAnimations().filter((a) => a.playState === "running").length, hidden: document.querySelectorAll("[data-motion='hidden']").length }));
  if (rm.running) fail("C10", "getAnimations", 390, "running=" + rm.running);
  if (rm.hidden) fail("C10", "[data-motion=hidden]", 390, "hidden=" + rm.hidden);
  await page.emulateMedia({ reducedMotion: "no-preference" });
}
run().catch((e) => { console.error(e); process.exit(2); });
