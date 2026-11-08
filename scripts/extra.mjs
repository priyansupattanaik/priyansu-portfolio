import fs from "node:fs";
import { chromium } from "playwright";

const base = process.env.AUDIT_URL || "http://127.0.0.1:3492";
const browser = await chromium.launch({ channel: "msedge", headless: true });
fs.mkdirSync("docs/screenshots", { recursive: true });
fs.mkdirSync("docs/evidence/verify", { recursive: true });

const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(base, { waitUntil: "networkidle" });
async function shot(name, selector, width) {
  await page.setViewportSize({ width, height: 900 });
  const node = page.locator(selector).first();
  await node.scrollIntoViewIfNeeded();
  await node.screenshot({ path: `docs/screenshots/${name}.png` });
}
await shot("hero-1440", "#hero", 1440);
await shot("hero-390", "#hero", 390);
await shot("hero-320", "#hero", 320);
await shot("work-1440", "#work", 1440);
await shot("skills-1440", "#skills", 1440);
await shot("skills-390", "#skills", 390);
await page.setViewportSize({ width: 1440, height: 900 });
await page.locator("[data-row='x']").hover();
await page.waitForTimeout(400);
await page.screenshot({ path: "docs/screenshots/connect-x-1440.png" });
await page.keyboard.press("Escape");
await page.locator("[data-row='medium']").hover();
await page.waitForTimeout(400);
await page.screenshot({ path: "docs/screenshots/connect-medium-1440.png" });
await page.setViewportSize({ width: 1024, height: 900 });
await page.locator("[data-row='linkedin']").hover();
await page.waitForTimeout(400);
await page.screenshot({ path: "docs/screenshots/connect-linkedin-1024.png" });

const keys = await page.evaluate(async () => {
  const focus = [];
  document.body.focus();
  for (let i = 0; i < 12; i += 1) {
    document.activeElement?.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", bubbles: true }));
  }
  return document.activeElement?.textContent?.trim().slice(0, 40) || document.activeElement?.tagName;
});
await page.keyboard.press("Tab");
await page.keyboard.press("Tab");
const afterTab = await page.evaluate(() => document.activeElement?.tagName || "");
await page.locator("[data-row='github']").focus();
await page.waitForTimeout(300);
await page.keyboard.press("Escape");
const closed = await page.evaluate(() => document.querySelector("[data-hover-card='github']")?.getAttribute("data-open"));

const reduce = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" });
await reduce.goto(base, { waitUntil: "networkidle" });
const motion = await reduce.evaluate(() => {
  const ticker = getComputedStyle(document.querySelector(".ticker-track")).animationName;
  const badge = document.querySelector("[data-badge]")?.getAttribute("style") || "";
  return { ticker, draggable: badge.includes("cursor") };
});

const fpsPage = await browser.newPage({ viewport: { width: 390, height: 844 } });
const client = await fpsPage.context().newCDPSession(fpsPage);
await client.send("Emulation.setCPUThrottlingRate", { rate: 4 });
await fpsPage.goto(base, { waitUntil: "networkidle" });
await fpsPage.evaluate(() => {
  window.__frames = [];
  let last = performance.now();
  const loop = (now) => {
    window.__frames.push(now - last);
    last = now;
    if (window.__frames.length < 90) requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
});
const badge = await fpsPage.locator("[data-badge]").boundingBox();
if (badge) {
  await fpsPage.mouse.move(badge.x + badge.width / 2, badge.y + 40);
  await fpsPage.mouse.down();
  await fpsPage.mouse.move(badge.x + badge.width / 2 + 60, badge.y + 140, { steps: 20 });
  await fpsPage.mouse.up();
}
await fpsPage.waitForTimeout(800);
const frames = await fpsPage.evaluate(() => window.__frames || []);
const avg = frames.length ? frames.reduce((sum, value) => sum + value, 0) / frames.length : 0;
const fps = avg ? Math.round(1000 / avg) : 0;

fs.writeFileSync("docs/evidence/verify/passes.json", JSON.stringify({ keys, afterTab, closed, motion, fps, samples: frames.length }, null, 2));
await browser.close();
console.log(JSON.stringify({ afterTab, closed, motion, fps }));
