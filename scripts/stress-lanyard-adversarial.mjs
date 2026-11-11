import { chromium } from "playwright";

const baseUrl = process.env.AUDIT_URL || "http://127.0.0.1:3492";

async function runAdversarialStress() {
  console.log("=== ADVERSARIAL STRESS TEST: LANYARD & BADGE ===");
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(baseUrl, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(400);

  const badge = page.locator("[data-badge]");
  const box = await badge.boundingBox();
  if (!box) throw new Error("Badge not found");

  const startX = box.x + box.width / 2;
  const startY = box.y + 40;

  // Stress 1: 5 rapid successive drag flicks
  console.log("Stress 1: 5 rapid successive drag flicks...");
  for (let i = 0; i < 5; i++) {
    await page.mouse.move(startX, startY);
    await page.mouse.down();
    await page.mouse.move(startX + 60, startY + 80, { steps: 2 });
    await page.mouse.up();
    await page.waitForTimeout(100);
  }
  // Wait for settle after rapid flicks
  const flickSettle = await page.waitForFunction(() => {
    const node = document.querySelector("[data-badge]");
    if (!node) return false;
    const matrix = new DOMMatrix(window.getComputedStyle(node).transform);
    return Math.abs(matrix.m41) < 0.1 && Math.abs(matrix.m42) < 0.1;
  }, { timeout: 2000 }).then(() => true).catch(() => false);
  console.log(`Rapid flicks settled back to origin: ${flickSettle}`);

  // Stress 2: Dragging while window resizes
  console.log("Stress 2: Dragging during viewport resize...");
  await page.mouse.move(startX, startY);
  await page.mouse.down();
  await page.mouse.move(startX + 50, startY + 70, { steps: 5 });
  await page.setViewportSize({ width: 1280, height: 850 });
  await page.waitForTimeout(100);
  await page.mouse.up();

  const resizeSettle = await page.waitForFunction(() => {
    const node = document.querySelector("[data-badge]");
    if (!node) return false;
    const matrix = new DOMMatrix(window.getComputedStyle(node).transform);
    return Math.abs(matrix.m41) < 0.1 && Math.abs(matrix.m42) < 0.1;
  }, { timeout: 2000 }).then(() => true).catch(() => false);
  console.log(`Resize during drag settled back to origin: ${resizeSettle}`);

  // Stress 3: Lanyard strap alignment after resize
  const gapAfterStress = await page.evaluate(() => {
    const path = document.querySelector(".lanyard path");
    const slot = document.querySelector("[data-slot]");
    if (!path || !slot) return null;
    const end = path.getPointAtLength(path.getTotalLength());
    const svg = path.ownerSVGElement;
    const pt = svg.createSVGPoint();
    pt.x = end.x;
    pt.y = end.y;
    const p = pt.matrixTransform(svg.getScreenCTM());
    const r = slot.getBoundingClientRect();
    const slotCenterX = r.x + r.width / 2;
    const slotCenterY = r.y + r.height / 2;
    return Math.hypot(p.x - slotCenterX, p.y - slotCenterY);
  });
  console.log(`Gap after adversarial stress tests: ${gapAfterStress?.toFixed(4)}px (must be <= 1.0px)`);

  await browser.close();

  if (flickSettle && resizeSettle && gapAfterStress <= 1.0) {
    console.log("ADVERSARIAL STRESS TEST: PASSED");
  } else {
    console.error("ADVERSARIAL STRESS TEST: FAILED");
    process.exit(1);
  }
}

runAdversarialStress().catch((e) => {
  console.error(e);
  process.exit(1);
});
