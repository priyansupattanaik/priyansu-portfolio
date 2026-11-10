import { spawn } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import { chromium } from "playwright";

const root = process.cwd();
const port = 3492;
const base = `http://127.0.0.1:${port}`;
let spawnedServer = null;

async function checkPort(p) {
  return new Promise((resolve) => {
    const s = net.createConnection({ port: p, host: "127.0.0.1" }, () => {
      s.end();
      resolve(true);
    });
    s.on("error", () => resolve(false));
  });
}

async function ensureServer() {
  const isUp = await checkPort(port);
  if (isUp) {
    console.log(`Server already running on port ${port}`);
    return;
  }
  console.log(`Starting Next.js server on port ${port}...`);
  spawnedServer = spawn("node", ["node_modules/next/dist/bin/next", "start", "-p", String(port)], {
    stdio: "ignore",
    detached: false,
  });

  for (let i = 0; i < 60; i++) {
    await new Promise((r) => setTimeout(r, 250));
    if (await checkPort(port)) {
      console.log(`Next.js server ready on port ${port}`);
      return;
    }
  }
  throw new Error("Server failed to start on port " + port);
}

async function run() {
  try {
    await ensureServer();

    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();

    // 1. Text & Links Extraction at 1440px
    console.log("Extracting baseline text and links at 1440px...");
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(base, { waitUntil: "networkidle" });

    // Scroll down to activate all reveal sections
    const maxScroll = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
    for (let y = 0; y <= maxScroll; y += 80) {
      await page.evaluate((top) => window.scrollTo(0, top), y);
      await page.waitForTimeout(50);
    }
    await page.waitForTimeout(500);

    const baselineData = await page.evaluate(() => {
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
        timestamp: new Date().toISOString(),
        textsCount: textSet.size,
        hrefsCount: hrefSet.size,
        texts: Array.from(textSet).sort(),
        hrefs: Array.from(hrefSet).sort(),
      };
    });

    const baselineDir = path.join(root, "docs", "evidence", "baseline");
    fs.mkdirSync(baselineDir, { recursive: true });
    const baselineFile = path.join(baselineDir, "text-before-g.json");
    fs.writeFileSync(baselineFile, JSON.stringify(baselineData, null, 2), "utf8");
    console.log(`Saved baseline text & hrefs to ${baselineFile} (${baselineData.texts.length} texts, ${baselineData.hrefs.length} hrefs)`);

    // 2. Section screenshots at 390px and 1440px
    const screenshotsDir = path.join(root, "docs", "screenshots-before-g");
    fs.mkdirSync(screenshotsDir, { recursive: true });

    const sections = ["hero", "ticker", "work", "experience", "education", "certifications", "skills", "connect", "contact"];
    const widths = [390, 1440];

    for (const width of widths) {
      console.log(`Capturing screenshots at ${width}px...`);
      await page.setViewportSize({ width, height: 900 });
      await page.goto(base, { waitUntil: "networkidle" });
      await page.waitForTimeout(400);

      // Hide fixed nav and pause ticker animation so section shots are clean
      await page.evaluate(() => {
        const nav = document.querySelector(".nav-root");
        if (nav) nav.style.display = "none";
        document.querySelectorAll(".ticker-track").forEach((el) => {
          el.style.animation = "none";
        });
      });

      // Capture full home screenshot
      await page.screenshot({ path: path.join(screenshotsDir, `home-${width}.png`), fullPage: true });
      console.log(`  Saved full home screenshot: home-${width}.png`);

      // Capture each section
      for (const id of sections) {
        const selector = id === "ticker" ? ".ticker-band" : `#${id}`;
        const locator = page.locator(selector);
        if ((await locator.count()) === 0) {
          console.warn(`  Warning: ${selector} not found at ${width}px`);
          continue;
        }

        await locator.evaluate((node) => node.scrollIntoView({ block: "center" }));
        await page.waitForFunction((secSelector) => {
          const root = document.querySelector(secSelector);
          return root && root.querySelectorAll("[data-motion='hidden'], [data-motion='in']").length === 0;
        }, selector, { timeout: 2500 }).catch(() => {});
        await page.waitForTimeout(350);

        const screenshotPath = path.join(screenshotsDir, `${id}-${width}.png`);
        await locator.screenshot({ path: screenshotPath });
        console.log(`  Saved section screenshot: ${id}-${width}.png`);
      }
    }

    await browser.close();
    console.log("Baseline capture complete!");
  } finally {
    if (spawnedServer) {
      console.log("Shutting down spawned Next.js server...");
      try { spawnedServer.kill(); } catch {}
    }
  }
}

run().catch((err) => {
  console.error("Baseline capture failed:", err);
  if (spawnedServer) {
    try { spawnedServer.kill(); } catch {}
  }
  process.exit(1);
});
