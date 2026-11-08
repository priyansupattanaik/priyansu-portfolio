import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import lighthouse from "lighthouse";

function findLauncher() {
  const root = path.join("node_modules", ".pnpm");
  const stack = [root];
  while (stack.length) {
    const dir = stack.pop();
    let names = [];
    try { names = fs.readdirSync(dir); } catch { continue; }
    for (const name of names) {
      const full = path.join(dir, name);
      if (name === "chrome-launcher" && fs.existsSync(path.join(full, "package.json"))) return full;
      if (name === "node_modules" || name.startsWith("chrome-launcher@") || name.startsWith("lighthouse@")) stack.push(full);
    }
  }
  throw new Error("chrome-launcher missing");
}

const require = createRequire(path.resolve("package.json"));
const launcher = require(path.resolve("node_modules/.pnpm/chrome-launcher@1.2.3_supports-color@8.1.1/node_modules/chrome-launcher"));
const chrome = await launcher.launch({
  chromePath: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  chromeFlags: ["--headless=new"],
});
const result = await lighthouse("http://127.0.0.1:3492", {
  port: chrome.port,
  output: "json",
  onlyCategories: ["performance", "accessibility", "best-practices", "seo"],
  formFactor: "mobile",
  screenEmulation: { mobile: true, width: 412, height: 823, deviceScaleFactor: 1.75, disabled: false },
});
await chrome.kill();
const scores = Object.fromEntries(Object.entries(result.lhr.categories).map(([key, value]) => [key, Math.round(value.score * 100)]));
fs.mkdirSync("docs/evidence/verify", { recursive: true });
fs.writeFileSync("docs/evidence/verify/lighthouse.json", JSON.stringify({ scores, fetchTime: result.lhr.fetchTime }, null, 2));
console.log(JSON.stringify(scores));
