import { spawn } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import { chromium } from "playwright";
import { checkBlank, checkCards, checkHover, checkLayer, prepare, runAlive } from "./interaction-test.mjs";

const root = process.cwd();
const outDir = path.join(root, "docs", "evidence", "interaction");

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

async function waitFor(url) {
  const started = Date.now();
  while (Date.now() - started < 90000) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch { /* retry */ }
    await new Promise((resolve) => setTimeout(resolve, 400));
  }
  throw new Error("server did not start");
}

const rows = [];
function caught(id, failed, message) {
  rows.push({ id, caught: failed, message: String(message).slice(0, 500) });
  console.log(`${failed ? "CAUGHT" : "MISSED"} ${id} ${String(message).slice(0, 180)}`);
}

const port = process.env.MUTATION_URL ? 0 : await freePort();
const base = process.env.MUTATION_URL || `http://127.0.0.1:${port}`;
let server;
if (!process.env.MUTATION_URL) {
  server = spawn("pnpm", ["exec", "next", "start", "-p", String(port), "-H", "127.0.0.1"], { cwd: root, shell: true, stdio: "ignore" });
  await waitFor(base);
}

const browser = await chromium.launch({ headless: true });

async function fresh() {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await prepare(page);
  await page.goto(base, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(400);
  return page;
}

try {
  {
    const page = await fresh();
    await page.evaluate(() => {
      const el = document.createElement("div");
      el.id = "mut-cover";
      el.style.cssText = "position:fixed;inset:0;z-index:10;pointer-events:none;background:rgba(0,0,0,0.01)";
      document.body.appendChild(el);
    });
    const layer = await checkLayer(page);
    caught("M1", layer.fixed.length + layer.z.length + layer.o1.length + layer.l1.length > 0, [...layer.fixed, ...layer.z, ...layer.o1, ...layer.l1].slice(0, 3).join(" | "));
    await page.close();
  }
  {
    const page = await fresh();
    await page.evaluate(() => {
      const el = document.createElement("div");
      el.id = "mut-grid";
      el.setAttribute("aria-hidden", "true");
      el.style.cssText = "position:absolute;inset:0;z-index:5;background-image:radial-gradient(circle,#111 1.5px,transparent 1.5px)";
      document.querySelector("#work").appendChild(el);
    });
    const layer = await checkLayer(page);
    caught("M2", layer.z.length + layer.deco.length + layer.l1.length > 0, [...layer.z, ...layer.deco, ...layer.l1].slice(0, 3).join(" | "));
    await page.close();
  }
  {
    const page = await fresh();
    await page.evaluate(() => { document.querySelector("#work .wrap").style.opacity = "0"; });
    const blank = await checkBlank(page);
    caught("M3", blank.problems.some((item) => item.includes("work")), blank.problems.join(","));
    await page.close();
  }
  {
    const page = await fresh();
    await page.evaluate(() => {
      document.querySelectorAll("[data-motion]").forEach((el) => el.removeAttribute("data-motion"));
      const style = document.createElement("style");
      style.textContent = "*{animation:none !important}";
      document.head.appendChild(style);
    });
    const report = await runAlive(page);
    const total = report.total || 1;
    const failed = report.stats.done / total < 0.95 || report.distinct < 5 || report.sampleCount < 3 || !report.tickerMoved;
    caught("M4", failed, JSON.stringify({ stats: report.stats, distinct: report.distinct, samples: report.sampleCount, ticker: report.tickerMoved }));
    await page.close();
  }
  {
    const page = await fresh();
    await page.evaluate(() => {
      window.__watchDrift = true;
      window.addEventListener("scroll", () => {
        document.querySelectorAll("#work article, #experience article").forEach((el, index) => {
          if (index < 5) el.style.setProperty("transform", `translateY(${window.scrollY / 100 * 40}px)`, "important");
        });
      }, { passive: true });
    });
    const layer = await checkLayer(page);
    caught("M5", layer.s1.length > 0, layer.s1.slice(0, 3).join(" | "));
    await page.close();
  }
  {
    const page = await fresh();
    await page.evaluate(() => {
      window.__midStable = () => {
        const banner = document.createElement("div");
        banner.style.height = "120px";
        const heading = document.querySelector("#work h2");
        heading.parentElement.insertBefore(banner, heading);
      };
    });
    const layer = await checkLayer(page);
    caught("M6", layer.s1.some((item) => item.includes("scrollHeight")), layer.s1.slice(0, 3).join(" | "));
    await page.close();
  }
  {
    const page = await fresh();
    await page.locator("#work").scrollIntoViewIfNeeded();
    const applied = await page.evaluate(() => {
      const card = document.querySelector("#work .bento-a");
      if (!card) return false;
      card.dataset.motion = "done";
      card.style.setProperty("transform", "translateY(12px)", "important");
      card.style.willChange = "transform";
      return true;
    });
    if (!applied) throw new Error("M7 found no work reveal");
    const layer = await checkLayer(page);
    caught("M7", layer.s1.some((item) => item.includes("transform") || item.includes("will-change")), layer.s1.slice(0, 3).join(" | "));
    await page.close();
  }
  {
    const page = await fresh();
    await page.evaluate(() => {
      document.querySelectorAll("[data-row]").forEach((row) => {
        row.addEventListener("mouseenter", () => { row.style.transform = "translate(-6px,-6px)"; });
      });
    });
    const hover = await checkHover(page);
    caught("M8", hover.stuck.length > 0 || hover.after !== hover.before, JSON.stringify({ stuck: hover.stuck, before: hover.before, after: hover.after }));
    await page.close();
  }
  {
    const page = await fresh();
    await page.addStyleTag({ content: ".profile-card[data-open='true']{z-index:1 !important;right:-8px !important;left:auto !important;}" });
    const problems = await checkCards(page, 1440);
    caught("M9", problems.length > 0, problems.slice(0, 4).join(" | "));
    await page.close();
  }
} finally {
  await browser.close();
  if (server) server.kill();
}

const missed = rows.filter((row) => !row.caught);
const lines = ["# Mutation report", "", `Run: ${new Date().toISOString()}`, ""];
for (const row of rows) lines.push(`- ${row.id}: ${row.caught ? "CAUGHT" : "MISSED"} ${row.message}`);
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, "mutation-report.md"), lines.join("\n"));
console.log(missed.length ? `mutation MISSED ${missed.map((row) => row.id).join(",")}` : "mutation CAUGHT 9");
process.exit(missed.length ? 1 : 0);
