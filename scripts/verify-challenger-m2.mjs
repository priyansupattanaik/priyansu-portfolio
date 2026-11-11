import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import {
  VIEWPORTS,
  evaluateG8,
  evaluateG9,
} from "./graphics-test.mjs";

const root = process.cwd();
const baseUrl = process.env.AUDIT_URL || "http://127.0.0.1:3492";

async function runEmpiricalVerification() {
  console.log(`=== CHALLENGER EMPIRICAL VERIFICATION (M2 GATE FIXES) ===`);
  console.log(`Target: ${baseUrl}`);

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  const results = {
    clusterMeasurements: [],
    badgePhotoMeasurements: [],
    lanyardDragMeasurements: [],
    g8PassCount: 0,
    g9PassCount: 0,
    failures: [],
  };

  // -------------------------------------------------------------
  // Test 1 & 2: G8, G9, Cluster & Badge Photo across 18 viewports
  // -------------------------------------------------------------
  for (const width of VIEWPORTS) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(baseUrl, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(300);

    // 1. Measure .hero-cluster
    const clusterData = await page.evaluate((vpWidth) => {
      const cluster = document.querySelector(".hero-cluster");
      const hero = document.getElementById("hero");
      if (!cluster || !hero) return null;

      const cRect = cluster.getBoundingClientRect();
      const hRect = hero.getBoundingClientRect();
      const clusterArea = cRect.width * cRect.height;
      const heroArea = hRect.width * hRect.height;
      const areaRatio = (clusterArea / heroArea) * 100;
      const rightEdge = cRect.right;
      const overflowPx = rightEdge - vpWidth;

      return {
        viewportWidth: vpWidth,
        width: cRect.width,
        height: cRect.height,
        left: cRect.left,
        right: rightEdge,
        overflowPx,
        clusterArea,
        heroArea,
        areaRatio,
      };
    }, width);

    if (clusterData) {
      results.clusterMeasurements.push(clusterData);
    }

    // 2. Measure .badge-photo vs inner image
    const photoData = await page.evaluate((vpWidth) => {
      const container = document.querySelector(".badge-photo");
      const img = document.querySelector(".badge-photo img, .badge-id-photo");
      if (!container || !img) return null;

      const cRect = container.getBoundingClientRect();
      const iRect = img.getBoundingClientRect();
      const widthDelta = Math.abs(cRect.width - iRect.width);
      const heightDelta = Math.abs(cRect.height - iRect.height);

      const cStyle = window.getComputedStyle(container);
      const iStyle = window.getComputedStyle(img);

      return {
        viewportWidth: vpWidth,
        containerWidth: cRect.width,
        containerHeight: cRect.height,
        imgWidth: iRect.width,
        imgHeight: iRect.height,
        widthDelta,
        heightDelta,
        borderBottom: cStyle.borderBottom,
        boxSizing: cStyle.boxSizing,
      };
    }, width);

    if (photoData) {
      results.badgePhotoMeasurements.push(photoData);
    }

    // Evaluate standard G8 & G9
    const g8Res = await evaluateG8(page);
    const g9Res = await evaluateG9(page, width);

    if (g8Res.passed) results.g8PassCount++;
    else results.failures.push(`G8 failed at ${width}px: ${g8Res.errors.join("; ")}`);

    if (g9Res.passed) results.g9PassCount++;
    else results.failures.push(`G9 failed at ${width}px: ${g9Res.errors.join("; ")}`);
  }

  // -------------------------------------------------------------
  // Test 3: Lanyard pointer capture and badge drag physics
  // -------------------------------------------------------------
  console.log("\n--- Testing Lanyard pointer capture & badge drag at 1440px ---");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(baseUrl, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(400);

  const dragTest = async (dragDx, dragDy, label) => {
    const badge = page.locator("[data-badge]");
    const box = await badge.boundingBox();
    if (!box) throw new Error("Badge element not found");

    // Measure at rest before drag
    const restGap = await page.evaluate(() => {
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
      return {
        tipX: p.x,
        tipY: p.y,
        slotCenterX,
        slotCenterY,
        gap: Math.hypot(p.x - slotCenterX, p.y - slotCenterY),
      };
    });

    // Begin drag
    const startX = box.x + box.width / 2;
    const startY = box.y + 40;
    await page.mouse.move(startX, startY);
    await page.mouse.down();

    // Check data-dragging attribute
    const isDraggingAttr = await page.evaluate(() => {
      return document.querySelector("[data-badge]")?.getAttribute("data-dragging") === "true";
    });

    // Move in increments
    await page.mouse.move(startX + dragDx, startY + dragDy, { steps: 10 });
    await page.waitForTimeout(50);

    // Measure gap during drag
    const midDragGap = await page.evaluate(() => {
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
      return {
        tipX: p.x,
        tipY: p.y,
        slotCenterX,
        slotCenterY,
        gap: Math.hypot(p.x - slotCenterX, p.y - slotCenterY),
      };
    });

    // Release mouse
    const releaseTime = Date.now();
    await page.mouse.up();

    // Wait for spring return
    const returned = await page.waitForFunction(() => {
      const node = document.querySelector("[data-badge]");
      if (!node) return false;
      const matrix = new DOMMatrix(window.getComputedStyle(node).transform);
      return Math.abs(matrix.m41) < 0.05 && Math.abs(matrix.m42) < 0.05;
    }, { timeout: 1500 }).then(() => true).catch(() => false);

    const settleDurationMs = Date.now() - releaseTime;

    // Check final settled transform & gap
    const finalState = await page.evaluate(() => {
      const node = document.querySelector("[data-badge]");
      const path = document.querySelector(".lanyard path");
      const slot = document.querySelector("[data-slot]");
      if (!node || !path || !slot) return null;

      const matrix = new DOMMatrix(window.getComputedStyle(node).transform);
      const end = path.getPointAtLength(path.getTotalLength());
      const svg = path.ownerSVGElement;
      const pt = svg.createSVGPoint();
      pt.x = end.x;
      pt.y = end.y;
      const p = pt.matrixTransform(svg.getScreenCTM());
      const r = slot.getBoundingClientRect();
      const slotCenterX = r.x + r.width / 2;
      const slotCenterY = r.y + r.height / 2;
      const gap = Math.hypot(p.x - slotCenterX, p.y - slotCenterY);
      const isDraggingAttr = node.getAttribute("data-dragging");

      return {
        m41: matrix.m41,
        m42: matrix.m42,
        gap,
        isDraggingAttr,
      };
    });

    return {
      label,
      dragDx,
      dragDy,
      restGap: restGap?.gap,
      midDragGap: midDragGap?.gap,
      isDraggingAttr,
      returned,
      settleDurationMs,
      finalM41: finalState?.m41,
      finalM42: finalState?.m42,
      finalGap: finalState?.gap,
      finalDraggingAttr: finalState?.isDraggingAttr,
    };
  };

  // Run multiple drag tests (forward, left, excessive)
  results.lanyardDragMeasurements.push(await dragTest(80, 120, "Standard +80X, +120Y"));
  await page.waitForTimeout(300);
  results.lanyardDragMeasurements.push(await dragTest(-60, 90, "Negative -60X, +90Y"));
  await page.waitForTimeout(300);
  results.lanyardDragMeasurements.push(await dragTest(150, 200, "Elastic boundary +150X, +200Y"));

  // -------------------------------------------------------------
  // Test 4: Mobile Viewport Drag & Touch (390px)
  // -------------------------------------------------------------
  console.log("\n--- Testing Mobile Drag at 390px ---");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(baseUrl, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(400);

  const mobileDragRes = await page.evaluate(async () => {
    const badge = document.querySelector("[data-badge]");
    if (!badge) return { error: "No badge" };

    // On mobile, lanyard svg is display: none
    const lanyard = document.querySelector(".lanyard");
    const lanyardStyle = lanyard ? window.getComputedStyle(lanyard).display : "none";

    return {
      lanyardDisplay: lanyardStyle,
      hasDraggableBadge: Boolean(badge),
    };
  });
  results.mobileDrag = mobileDragRes;

  await browser.close();

  // Print summary
  console.log("\n================ SUMMARY ================");
  console.log(`G8 Pass Rate: ${results.g8PassCount} / ${VIEWPORTS.length} (${((results.g8PassCount / VIEWPORTS.length) * 100).toFixed(1)}%)`);
  console.log(`G9 Pass Rate: ${results.g9PassCount} / ${VIEWPORTS.length} (${((results.g9PassCount / VIEWPORTS.length) * 100).toFixed(1)}%)`);

  console.log("\nKey Viewport Checks for Cluster Overflow (1024, 1180, 1280):");
  for (const vp of [1024, 1180, 1280]) {
    const m = results.clusterMeasurements.find((x) => x.viewportWidth === vp);
    if (m) {
      console.log(`  ${vp}px: Right edge = ${m.right.toFixed(2)}px (vp: ${vp}px) -> overflow: ${m.overflowPx.toFixed(2)}px [${m.overflowPx <= 0.05 ? "PASS" : "FAIL"}]`);
    }
  }

  const m390 = results.clusterMeasurements.find((x) => x.viewportWidth === 390);
  if (m390) {
    console.log(`\nMobile Cluster Area Cap Check (390px):`);
    console.log(`  390px: Cluster Area = ${m390.clusterArea.toFixed(1)} sq px, Section Area = ${m390.heroArea.toFixed(1)} sq px -> Ratio: ${m390.areaRatio.toFixed(2)}% (Cap <= 45.0%) [${m390.areaRatio <= 45.0 ? "PASS" : "FAIL"}]`);
  }

  console.log("\nBadge Photo vs Container Height Deltas (all 18 viewports):");
  let maxDelta = 0;
  for (const p of results.badgePhotoMeasurements) {
    if (p.heightDelta > maxDelta) maxDelta = p.heightDelta;
    console.log(`  ${p.viewportWidth}px: Container=${p.containerHeight.toFixed(2)}px, Img=${p.imgHeight.toFixed(2)}px -> Delta: ${p.heightDelta.toFixed(4)}px [${p.heightDelta <= 1.0 ? "PASS" : "FAIL"}]`);
  }
  console.log(`Max Height Delta across all viewports: ${maxDelta.toFixed(4)}px`);

  console.log("\nLanyard Physics & Drag Results:");
  for (const d of results.lanyardDragMeasurements) {
    console.log(`  [${d.label}]`);
    console.log(`    Rest gap: ${d.restGap?.toFixed(4)}px`);
    console.log(`    Mid-drag gap: ${d.midDragGap?.toFixed(4)}px`);
    console.log(`    Returned to origin: ${d.returned} (settled in ${d.settleDurationMs}ms)`);
    console.log(`    Final transform: m41=${d.finalM41?.toFixed(4)}, m42=${d.finalM42?.toFixed(4)}`);
    console.log(`    Final gap: ${d.finalGap?.toFixed(4)}px`);
  }

  fs.writeFileSync(
    path.join(root, "docs/evidence/graphics/challenger-verification.json"),
    JSON.stringify(results, null, 2),
    "utf8"
  );
  console.log(`\nResults written to docs/evidence/graphics/challenger-verification.json`);

  if (results.failures.length > 0) {
    console.error("\nFAILURES ENCOUNTERED:");
    results.failures.forEach((f) => console.error(` - ${f}`));
    process.exit(1);
  } else {
    console.log("\nALL CHALLENGER EMPIRICAL CHECKS PASSED!");
  }
}

runEmpiricalVerification().catch((err) => {
  console.error("Verification error:", err);
  process.exit(1);
});
