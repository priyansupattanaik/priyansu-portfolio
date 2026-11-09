import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import lighthouse from "lighthouse";
import { chromium } from "playwright";

const root = process.cwd();
const routes = ["/", "/work/career-copilot", "/work/vision-guard-ai"];

async function run() {
  const port = 62805;
  const server = spawn("node", ["node_modules/next/dist/bin/next", "start", "-p", String(port)], {
    cwd: root,
    stdio: "ignore",
    detached: false,
  });

  await new Promise((r) => setTimeout(r, 2500));

  try {
    const browser = await chromium.launch({
      args: ["--remote-debugging-port=9222", "--no-sandbox"],
      headless: true,
    });

    const results = {};

    for (const r of routes) {
      console.log(`Running Lighthouse for ${r}...`);
      const url = `http://localhost:${port}${r}`;
      const runnerResult = await lighthouse(url, {
        port: 9222,
        output: "json",
        logLevel: "error",
        formFactor: "mobile",
        screenEmulation: {
          mobile: true,
          width: 390,
          height: 844,
          deviceScaleFactor: 3,
          disabled: false,
        },
        throttlingMethod: "simulate",
      });

      const lhr = runnerResult.lhr;
      results[r] = {
        performance: Math.round((lhr.categories.performance?.score || 0) * 100),
        accessibility: Math.round((lhr.categories.accessibility?.score || 0) * 100),
        bestPractices: Math.round((lhr.categories["best-practices"]?.score || 0) * 100),
        seo: Math.round((lhr.categories.seo?.score || 0) * 100),
        fcp: lhr.audits["first-contentful-paint"]?.displayValue,
        lcp: lhr.audits["largest-contentful-paint"]?.displayValue,
        cls: lhr.audits["cumulative-layout-shift"]?.displayValue,
        tbt: lhr.audits["total-blocking-time"]?.displayValue,
        speedIndex: lhr.audits["speed-index"]?.displayValue,
      };
      console.log(`${r} -> Performance: ${results[r].performance}, Accessibility: ${results[r].accessibility}, Best Practices: ${results[r].bestPractices}, SEO: ${results[r].seo}`);
    }

    await browser.close();

    fs.mkdirSync(path.join(root, "docs/evidence/verify"), { recursive: true });
    fs.writeFileSync(path.join(root, "docs/evidence/verify/lighthouse.json"), JSON.stringify(results, null, 2));
    console.log("Saved Lighthouse report to docs/evidence/verify/lighthouse.json");
  } finally {
    server.kill();
  }
}

run().catch((e) => {
  console.error("Lighthouse run failed:", e);
  process.exit(1);
});
