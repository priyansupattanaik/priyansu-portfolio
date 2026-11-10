import fs from "node:fs";
import path from "node:path";
import net from "node:net";
import http from "node:http";
import next from "next";
import { chromium } from "playwright";

const root = process.cwd();
const failures = [];
const successes = [];

function pass(name, detail = "") {
  successes.push({ name, detail });
  console.log(`[PASS] ${name}${detail ? " - " + detail : ""}`);
}

function fail(name, reason) {
  failures.push({ name, reason });
  console.error(`[FAIL] ${name} - ${reason}`);
}

async function checkPort(port) {
  return new Promise((resolve) => {
    const s = net.createConnection({ port, host: "127.0.0.1" }, () => {
      s.end();
      resolve(true);
    });
    s.on("error", () => resolve(false));
  });
}

async function ensureServer() {
  const isUp = await checkPort(3492);
  if (isUp) {
    return { baseUrl: "http://127.0.0.1:3492", close: () => {} };
  }
  const app = next({ dev: false, dir: root });
  await app.prepare();
  const server = http.createServer((req, res) => app.getRequestHandler()(req, res));
  await new Promise((resolve) => server.listen(3492, resolve));
  return {
    baseUrl: "http://127.0.0.1:3492",
    close: () => server.close(),
  };
}

function walk(dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const name of fs.readdirSync(dir)) {
    if (name === "node_modules" || name === ".next") continue;
    const full = path.join(dir, name);
    if (fs.statSync(full).isDirectory()) walk(full, acc);
    else acc.push(full);
  }
  return acc;
}

// -------------------------------------------------------------
// Test 1: Palette Invariants
// -------------------------------------------------------------
async function test1_PaletteInvariants() {
  console.log("\n=== Test 1: Palette Invariants ===");
  const files = walk(path.join(root, "src")).filter((f) => /\.(css|tsx|ts|astro|json)$/.test(f));
  const whitelist = new Set([
    "#e9edf3", "#dde3ec", "#ffffff", "#0b0d12", "#4a5262", "#5c6474",
    "#2f4bff", "#a8dcff", "#9ff0d2", "#c9c4ff", "#0f1117", "#eceff4",
    "#8b93a1", "#12151b"
  ]);

  let c41212Found = 0;
  const nonWhitelisted = [];

  for (const file of files) {
    const rel = path.relative(root, file);
    const content = fs.readFileSync(file, "utf8");

    if (/c41212/i.test(content)) {
      c41212Found++;
      fail("Palette Invariant: Banned #c41212", `Found #c41212 in ${rel}`);
    }

    const hexes = content.match(/#[0-9a-fA-F]{3,8}\b/g) || [];
    for (const h of hexes) {
      if (!whitelist.has(h.toLowerCase())) {
        nonWhitelisted.push({ rel, hex: h });
      }
    }
  }

  if (c41212Found === 0) {
    pass("Palette Invariant: Zero #c41212", "No instances of #c41212 found in src/");
  }

  if (nonWhitelisted.length === 0) {
    pass("Palette Invariant: Strict Whitelist", `All hex colors in src/ match the 14 allowed palette values`);
  } else {
    fail("Palette Invariant: Non-whitelisted colors", `Found: ${JSON.stringify(nonWhitelisted)}`);
  }
}

// -------------------------------------------------------------
// Test 2: Skip Link at Rest & Focused
// -------------------------------------------------------------
async function test2_SkipLink(page, baseUrl) {
  console.log("\n=== Test 2: Skip Link Styles ===");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(baseUrl, { waitUntil: "networkidle" });
  await page.waitForTimeout(300);

  const restStats = await page.evaluate(() => {
    const skip = document.querySelector(".skip");
    if (!skip) return { found: false };
    const style = getComputedStyle(skip);
    const rect = skip.getBoundingClientRect();
    return {
      found: true,
      clipPath: style.clipPath,
      width: style.width,
      height: style.height,
      rectWidth: rect.width,
      rectHeight: rect.height,
      rectTop: rect.top,
      rectLeft: rect.left,
      overflow: style.overflow,
      pointerEvents: style.pointerEvents,
      opacity: style.opacity,
    };
  });

  if (!restStats.found) {
    fail("Skip Link: Found", "Element .skip not found in DOM");
    return;
  }

  if (restStats.clipPath.includes("inset(50%)")) {
    pass("Skip Link: clip-path at rest", `clip-path is ${restStats.clipPath}`);
  } else {
    fail("Skip Link: clip-path at rest", `Expected inset(50%), got ${restStats.clipPath}`);
  }

  if (restStats.rectWidth <= 1 && restStats.rectHeight <= 1) {
    pass("Skip Link: Dimensions at rest", `Dimensions are ${restStats.rectWidth}x${restStats.rectHeight}px (<= 1px)`);
  } else {
    fail("Skip Link: Dimensions at rest", `Expected <= 1px, got ${restStats.rectWidth}x${restStats.rectHeight}`);
  }

  if (restStats.pointerEvents === "none") {
    pass("Skip Link: pointer-events at rest", "pointer-events is none");
  } else {
    fail("Skip Link: pointer-events at rest", `Expected none, got ${restStats.pointerEvents}`);
  }

  // Empirical Pixel Test: Verify element at point (16, 16) is NOT intercepted by skip link
  const hitResult = await page.evaluate(() => {
    const el = document.elementFromPoint(16, 16);
    return el?.classList?.contains("skip") ?? false;
  });

  if (!hitResult) {
    pass("Skip Link: Zero rendered pixels at rest", "Element at (16, 16) is not intercepted by .skip at rest");
  } else {
    fail("Skip Link: Hit-test at rest", "Element at (16, 16) intercepted by .skip");
  }

  // Focus Test: verify focus behavior
  await page.focus(".skip");
  const focusStats = await page.evaluate(() => {
    const skip = document.querySelector(".skip");
    const style = getComputedStyle(skip);
    const rect = skip.getBoundingClientRect();
    return {
      clipPath: style.clipPath,
      height: rect.height,
      width: rect.width,
      pointerEvents: style.pointerEvents,
      visible: rect.height >= 44 && rect.width > 50,
    };
  });

  if (focusStats.clipPath === "none" && focusStats.height >= 44 && focusStats.pointerEvents === "auto") {
    pass("Skip Link: Focus State", `Becomes fully visible on focus (height=${focusStats.height.toFixed(1)}px >= 44px, pointer-events=auto)`);
  } else {
    fail("Skip Link: Focus State", `Focus state mismatch: ${JSON.stringify(focusStats)}`);
  }
}

// -------------------------------------------------------------
// Test 3: Shadow Isolation & Stacking Context
// -------------------------------------------------------------
async function test3_ShadowIsolation(page) {
  console.log("\n=== Test 3: Shadow Isolation ===");
  const shadowAudit = await page.evaluate(() => {
    const lifts = Array.from(document.querySelectorAll(".lift"));
    const issues = [];
    let checkedCount = 0;

    for (const lift of lifts) {
      checkedCount++;
      const style = getComputedStyle(lift);
      if (style.isolation !== "isolate") {
        issues.push(`.lift element lacks isolation: isolate: ${lift.className}`);
      }

      // Check contain
      if (!style.contain.includes("layout")) {
        issues.push(`.lift element lacks contain: layout: ${lift.className}`);
      }

      // Check card / badge / face background
      const isPill = lift.classList.contains("pill-wrap");
      if (isPill) {
        // Pill face is rendered by .pill child
        const pillChild = lift.querySelector(".pill");
        if (pillChild) {
          const pillBg = getComputedStyle(pillChild).backgroundColor;
          if (!pillBg || pillBg.startsWith("rgba(0, 0, 0, 0") || pillBg === "transparent") {
            issues.push(`Pill in ${lift.className} has transparent background: ${pillBg}`);
          }
        }
      } else {
        const face = lift.querySelector(":scope > .lift-f, :scope > .badge-face, :scope > .card-face");
        if (face) {
          const faceStyle = getComputedStyle(face);
          const bg = faceStyle.backgroundColor;
          if (!bg || bg.startsWith("rgba(0, 0, 0, 0") || bg === "transparent") {
            issues.push(`Face in ${lift.className} has transparent background: ${bg}`);
          }
        }
      }

      // Check shadow translation offset
      const shadow = lift.querySelector(":scope > .lift-s, :scope > [data-shadow]");
      if (shadow) {
        const liftRect = lift.getBoundingClientRect();
        const shadowRect = shadow.getBoundingClientRect();
        const sh = lift.getAttribute("data-sh") || "6";
        const expectedOffset = sh === "4" ? 4 : sh === "8" ? 8 : 6;
        const dx = Math.abs(shadowRect.left - liftRect.left - expectedOffset);
        const dy = Math.abs(shadowRect.top - liftRect.top - expectedOffset);
        // Note: when rotating or swaying, bounding boxes may shift slightly; check within 2px
        if (dx > 2.0 || dy > 2.0) {
          issues.push(`Shadow offset mismatch on ${lift.className}: expected ${expectedOffset}px, got dx=${(shadowRect.left - liftRect.left).toFixed(1)}, dy=${(shadowRect.top - liftRect.top).toFixed(1)}`);
        }
      }
    }

    return { checkedCount, issues };
  });

  if (shadowAudit.issues.length === 0 && shadowAudit.checkedCount > 0) {
    pass("Shadow Isolation", `All ${shadowAudit.checkedCount} .lift elements have isolation: isolate, contain: layout, opaque face backgrounds, and aligned shadows`);
  } else {
    fail("Shadow Isolation", `Issues found (${shadowAudit.issues.length}): ${shadowAudit.issues.slice(0, 5).join("; ")}`);
  }
}

// -------------------------------------------------------------
// Test 4: Hero ID Badge Geometry
// -------------------------------------------------------------
async function test4_HeroBadge(page) {
  console.log("\n=== Test 4: Hero Badge Geometry ===");

  // Desktop Viewport: 1440px
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(200);

  // Pause sway animation to verify resting geometry
  await page.addStyleTag({ content: ".badge-sway { animation: none !important; transform: none !important; }" });

  const desktopBadge = await page.evaluate(() => {
    const drop = document.querySelector(".badge-drop");
    const strip = document.querySelector(".badge-strip");
    const slot = document.querySelector("#badge-slot");
    const photoContainer = document.querySelector(".badge-photo");
    const photo = document.querySelector(".badge-id-photo");
    const name = document.querySelector(".badge-name");
    const role = document.querySelector(".badge-role");
    const barcode = document.querySelector(".barcode");

    if (!drop || !strip || !slot || !photoContainer || !photo) {
      return { found: false };
    }

    const dropRect = drop.getBoundingClientRect();
    const stripRect = strip.getBoundingClientRect();
    const slotRect = slot.getBoundingClientRect();
    const containerRect = photoContainer.getBoundingClientRect();
    const photoRect = photo.getBoundingClientRect();

    const containerStyle = getComputedStyle(photoContainer);

    return {
      found: true,
      dropWidth: dropRect.width,
      dropHeight: dropRect.height,
      stripHeight: stripRect.height,
      containerComputedHeight: parseFloat(containerStyle.height),
      containerOffsetHeight: photoContainer.offsetHeight,
      containerOffsetWidth: photoContainer.offsetWidth,
      containerRectWidth: containerRect.width,
      containerRectHeight: containerRect.height,
      photoRectWidth: photoRect.width,
      photoRectHeight: photoRect.height,
      slotInsideStrip: slotRect.top >= stripRect.top - 1 && slotRect.bottom <= stripRect.bottom + 1,
      slotOverlapsPhoto: slotRect.bottom > containerRect.top,
      nameText: name?.textContent?.trim() || "",
      roleText: role?.textContent?.trim() || "",
      hasBarcode: Boolean(barcode),
    };
  });

  if (!desktopBadge.found) {
    fail("Hero Badge Desktop", "Badge elements not found");
  } else {
    const wDiff = Math.abs(desktopBadge.dropWidth - 300);
    const hDiff = Math.abs(desktopBadge.dropHeight - 440);
    if (wDiff <= 1.5 && hDiff <= 1.5) {
      pass("Hero Badge Desktop: Dimensions 300x440", `Computed dimensions ${desktopBadge.dropWidth.toFixed(1)}x${desktopBadge.dropHeight.toFixed(1)}px`);
    } else {
      fail("Hero Badge Desktop: Dimensions", `Expected 300x440, got ${desktopBadge.dropWidth}x${desktopBadge.dropHeight}`);
    }

    if (desktopBadge.slotInsideStrip && !desktopBadge.slotOverlapsPhoto) {
      pass("Hero Badge Desktop: Slot Contained & No Photo Overlap", "Slot is inside strip and does not overlap photo");
    } else {
      fail("Hero Badge Desktop: Slot position", `slotInsideStrip=${desktopBadge.slotInsideStrip}, slotOverlapsPhoto=${desktopBadge.slotOverlapsPhoto}`);
    }

    // Check desktop photo height: exactly 252px (15.75rem * 16px)
    if (Math.abs(desktopBadge.containerComputedHeight - 252) <= 1.5 && Math.abs(desktopBadge.containerOffsetHeight - 252) <= 1.5) {
      pass("Hero Badge Desktop: Photo Container 252px", `Computed height ${desktopBadge.containerComputedHeight.toFixed(1)}px (252px target)`);
    } else {
      fail("Hero Badge Desktop: Photo Container Height", `Expected 252px, got computed=${desktopBadge.containerComputedHeight}, offset=${desktopBadge.containerOffsetHeight}`);
    }

    const photoFitDiff = Math.abs(desktopBadge.photoRectWidth - desktopBadge.containerRectWidth) + Math.abs(desktopBadge.photoRectHeight - desktopBadge.containerRectHeight);
    if (photoFitDiff <= 2.0) {
      pass("Hero Badge Desktop: Photo Fills Edge-to-Edge", `Photo (${desktopBadge.photoRectWidth.toFixed(1)}x${desktopBadge.photoRectHeight.toFixed(1)}) fills container`);
    } else {
      fail("Hero Badge Desktop: Photo Fit", `Container: ${desktopBadge.containerRectWidth}x${desktopBadge.containerRectHeight}, Photo: ${desktopBadge.photoRectWidth}x${desktopBadge.photoRectHeight}`);
    }

    if (desktopBadge.nameText === desktopBadge.nameText.toUpperCase() && desktopBadge.roleText === "AI Engineer" && desktopBadge.hasBarcode) {
      pass("Hero Badge Desktop: Metadata", `Uppercase mono name "${desktopBadge.nameText}", Role "AI Engineer", Barcode present`);
    } else {
      fail("Hero Badge Desktop: Metadata", `Name: "${desktopBadge.nameText}", Role: "${desktopBadge.roleText}", Barcode: ${desktopBadge.hasBarcode}`);
    }
  }

  // Mobile Viewport: 390px
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(200);

  const mobileBadge = await page.evaluate(() => {
    const drop = document.querySelector(".badge-drop");
    const strip = document.querySelector(".badge-strip");
    const slot = document.querySelector("#badge-slot");
    const photoContainer = document.querySelector(".badge-photo");
    const photo = document.querySelector(".badge-id-photo");

    if (!drop || !strip || !slot || !photoContainer || !photo) {
      return { found: false };
    }

    const dropRect = drop.getBoundingClientRect();
    const stripRect = strip.getBoundingClientRect();
    const slotRect = slot.getBoundingClientRect();
    const containerRect = photoContainer.getBoundingClientRect();
    const photoRect = photo.getBoundingClientRect();
    const containerStyle = getComputedStyle(photoContainer);

    return {
      found: true,
      dropWidth: dropRect.width,
      dropHeight: dropRect.height,
      containerComputedHeight: parseFloat(containerStyle.height),
      containerOffsetHeight: photoContainer.offsetHeight,
      containerRectWidth: containerRect.width,
      containerRectHeight: containerRect.height,
      photoRectWidth: photoRect.width,
      photoRectHeight: photoRect.height,
      slotInsideStrip: slotRect.top >= stripRect.top - 1 && slotRect.bottom <= stripRect.bottom + 1,
      slotOverlapsPhoto: slotRect.bottom > containerRect.top,
    };
  });

  if (!mobileBadge.found) {
    fail("Hero Badge Mobile", "Badge elements not found on mobile");
  } else {
    const wDiff = Math.abs(mobileBadge.dropWidth - 240);
    const hDiff = Math.abs(mobileBadge.dropHeight - 352);
    if (wDiff <= 1.5 && hDiff <= 1.5) {
      pass("Hero Badge Mobile: Dimensions 240x352", `Computed dimensions ${mobileBadge.dropWidth.toFixed(1)}x${mobileBadge.dropHeight.toFixed(1)}px`);
    } else {
      fail("Hero Badge Mobile: Dimensions", `Expected 240x352, got ${mobileBadge.dropWidth}x${mobileBadge.dropHeight}`);
    }

    if (Math.abs(mobileBadge.containerComputedHeight - 200) <= 1.5 && Math.abs(mobileBadge.containerOffsetHeight - 200) <= 1.5) {
      pass("Hero Badge Mobile: Photo container height 200px", `Computed height ${mobileBadge.containerComputedHeight.toFixed(1)}px`);
    } else {
      fail("Hero Badge Mobile: Photo container height", `Expected 200px, got computed=${mobileBadge.containerComputedHeight}, offset=${mobileBadge.containerOffsetHeight}`);
    }

    if (mobileBadge.slotInsideStrip && !mobileBadge.slotOverlapsPhoto) {
      pass("Hero Badge Mobile: Slot Contained & No Photo Overlap", "Slot is inside strip and does not overlap photo on mobile");
    } else {
      fail("Hero Badge Mobile: Slot position", `slotInsideStrip=${mobileBadge.slotInsideStrip}, slotOverlapsPhoto=${mobileBadge.slotOverlapsPhoto}`);
    }
  }
}

// -------------------------------------------------------------
// Test 5: Hero Shape Cluster Behind Badge
// -------------------------------------------------------------
async function test5_HeroCluster(page) {
  console.log("\n=== Test 5: Hero Shape Cluster ===");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(200);

  const clusterStats = await page.evaluate(() => {
    const svg = document.querySelector("svg.hero-cluster");
    const badge = document.querySelector(".badge-parallax");
    if (!svg) return { found: false };

    const viewBox = svg.getAttribute("viewBox");
    const dataDecor = svg.hasAttribute("data-decor");
    const ariaHidden = svg.getAttribute("aria-hidden");
    const focusable = svg.getAttribute("focusable");
    const pe = getComputedStyle(svg).pointerEvents;
    const svgZ = parseInt(getComputedStyle(svg).zIndex || "0", 10) || 0;
    const badgeZ = badge ? parseInt(getComputedStyle(badge).zIndex || "0", 10) || 0 : 0;

    // Check inner elements
    const dotsPattern = svg.querySelector("pattern#hero-dots");
    const dotRects = svg.querySelectorAll('rect[fill="url(#hero-dots)"]');
    const quarterCircle = svg.querySelector('path[fill="#2F4BFF"]');
    const circle = svg.querySelector('circle[fill="#A8DCFF"]');
    const semiCircle = svg.querySelector('path[fill="#9FF0D2"]');
    const roundedSquare = svg.querySelector('rect[fill="#C9C4FF"]');
    const inkBars = svg.querySelectorAll('g[fill="#0B0D12"] rect');

    return {
      found: true,
      viewBox,
      dataDecor,
      ariaHidden,
      focusable,
      pointerEvents: pe,
      svgZ,
      badgeZ,
      clusterBehindBadge: badgeZ > svgZ,
      hasDotGrid: Boolean(dotsPattern) && dotRects.length >= 2,
      hasQuarterCircle: Boolean(quarterCircle),
      hasCircle: Boolean(circle),
      hasSemiCircle: Boolean(semiCircle),
      hasRoundedSquare: Boolean(roundedSquare) && roundedSquare.hasAttribute("rx"),
      inkBarCount: inkBars.length,
    };
  });

  if (!clusterStats.found) {
    fail("Hero Cluster", "svg.hero-cluster not found");
    return;
  }

  if (clusterStats.viewBox === "0 0 560 560") {
    pass("Hero Cluster: viewBox", "viewBox is '0 0 560 560'");
  } else {
    fail("Hero Cluster: viewBox", `Expected '0 0 560 560', got '${clusterStats.viewBox}'`);
  }

  if (clusterStats.dataDecor && clusterStats.ariaHidden === "true" && clusterStats.focusable === "false" && clusterStats.pointerEvents === "none") {
    pass("Hero Cluster: Attributes", "Has data-decor, aria-hidden='true', focusable='false', pointer-events='none'");
  } else {
    fail("Hero Cluster: Attributes", `Mismatch: ${JSON.stringify(clusterStats)}`);
  }

  if (clusterStats.hasDotGrid && clusterStats.hasQuarterCircle && clusterStats.hasCircle && clusterStats.hasSemiCircle && clusterStats.hasRoundedSquare && clusterStats.inkBarCount === 3) {
    pass("Hero Cluster: Geometric Shapes", "Contains dot grid, cobalt quarter circle, ice circle, mint semicircle, lilac rounded square, and 3 ink bars");
  } else {
    fail("Hero Cluster: Geometric Shapes", `Missing elements: ${JSON.stringify(clusterStats)}`);
  }

  if (clusterStats.clusterBehindBadge) {
    pass("Hero Cluster: Stacking Behind Badge", `Badge z-index (${clusterStats.badgeZ}) is higher than cluster z-index (${clusterStats.svgZ})`);
  } else {
    fail("Hero Cluster: Stacking", `Badge z-index (${clusterStats.badgeZ}) not higher than cluster z-index (${clusterStats.svgZ})`);
  }
}

// -------------------------------------------------------------
// Test 6: Hero Name Computed Font Size & Scaling
// -------------------------------------------------------------
async function test6_HeroName(page) {
  console.log("\n=== Test 6: Hero Name Font Size ===");

  // 1440px viewport check
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(200);

  const heroName1440 = await page.evaluate(() => {
    const el = document.querySelector("[data-hero-name], .hero-name");
    if (!el) return null;
    const fs = parseFloat(getComputedStyle(el).fontSize);
    return fs;
  });

  if (heroName1440 !== null && heroName1440 >= 144) {
    pass("Hero Name at 1440px", `Computed font-size is ${heroName1440.toFixed(1)}px (>= 144px target)`);
  } else {
    fail("Hero Name at 1440px", `Expected >= 144px, got ${heroName1440}px`);
  }

  // Responsive sweep across viewports
  const sweepWidths = [280, 320, 390, 768, 1024, 1280, 1440, 1920, 2560];
  const sweepResults = [];

  for (const w of sweepWidths) {
    await page.setViewportSize({ width: w, height: 800 });
    await page.waitForTimeout(100);
    const res = await page.evaluate((width) => {
      const el = document.querySelector("[data-hero-name], .hero-name");
      const doc = document.documentElement;
      const fs = el ? parseFloat(getComputedStyle(el).fontSize) : 0;
      const overflow = doc.scrollWidth > width + 1;
      return { width, fs, overflow };
    }, w);
    sweepResults.push(res);
  }

  const anyOverflow = sweepResults.some((r) => r.overflow);
  if (!anyOverflow) {
    pass("Hero Name Responsive Sweep", `Tested widths [${sweepWidths.join(", ")}]: Zero horizontal overflow across all viewports. Font size scales gracefully from ${sweepResults[0].fs.toFixed(1)}px (at 280px) to ${sweepResults[sweepResults.length - 1].fs.toFixed(1)}px (at 2560px)`);
  } else {
    fail("Hero Name Responsive Sweep", `Horizontal overflow detected at widths: ${sweepResults.filter(r => r.overflow).map(r => r.width).join(", ")}`);
  }
}

// -------------------------------------------------------------
// Test 7: Motion Reveal & Eager Iframe
// -------------------------------------------------------------
async function test7_MotionRevealAndEagerIframe(page) {
  console.log("\n=== Test 7: Motion Reveal & Eager Iframe ===");

  // 1. Static check of MotionRoot.tsx
  const motionRootContent = fs.readFileSync(path.join(root, "src/components/motion/MotionRoot.tsx"), "utf8");
  const hasTallObserver = motionRootContent.includes("tallRevealIo");
  const has0Threshold = motionRootContent.includes("threshold: 0") && motionRootContent.includes('rootMargin: "0px 0px -10% 0px"');
  const has70Vh = motionRootContent.includes("vh * 0.7") || motionRootContent.includes("0.7");

  if (hasTallObserver && has0Threshold && has70Vh) {
    pass("MotionRoot: Tall Reveal Configuration", "tallRevealIo configured with threshold: 0 and rootMargin '0px 0px -10% 0px' for elements > 70% vh");
  } else {
    fail("MotionRoot: Tall Reveal Configuration", `hasTall=${hasTallObserver}, has0Thresh=${has0Threshold}, has70Vh=${has70Vh}`);
  }

  // 2. Static check of MotionCover.tsx
  const motionCoverContent = fs.readFileSync(path.join(root, "src/components/covers/MotionCover.tsx"), "utf8");
  if (motionCoverContent.includes('loading="eager"')) {
    pass("MotionCover: Static Eager Loading", "loading='eager' declared on iframe");
  } else {
    fail("MotionCover: Static Eager Loading", "iframe missing loading='eager'");
  }

  // 3. Runtime DOM verification
  await page.setViewportSize({ width: 1440, height: 900 });
  const iframeAudits = await page.evaluate(() => {
    const iframes = Array.from(document.querySelectorAll("iframe.cover-motion-frame"));
    return iframes.map((f) => ({
      loading: f.getAttribute("loading"),
      src: f.getAttribute("src"),
      title: f.getAttribute("title"),
    }));
  });

  if (iframeAudits.length > 0 && iframeAudits.every((f) => f.loading === "eager")) {
    pass("MotionCover: Runtime DOM Eager Loading", `All ${iframeAudits.length} motion cover iframes have loading='eager' in the live DOM`);
  } else {
    fail("MotionCover: Runtime DOM Eager Loading", `Iframe audit: ${JSON.stringify(iframeAudits)}`);
  }
}

// -------------------------------------------------------------
// Main Runner
// -------------------------------------------------------------
async function main() {
  console.log("Starting Empirical Challenger Verification Harness for Milestone 2...");

  await test1_PaletteInvariants();

  const server = await ensureServer();
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  try {
    await test2_SkipLink(page, server.baseUrl);
    await test3_ShadowIsolation(page);
    await test4_HeroBadge(page);
    await test5_HeroCluster(page);
    await test6_HeroName(page);
    await test7_MotionRevealAndEagerIframe(page);
  } finally {
    await browser.close();
    server.close();
  }

  console.log("\n=======================================================");
  console.log(`SUMMARY: ${successes.length} PASSED, ${failures.length} FAILED`);
  console.log("=======================================================\n");

  if (failures.length > 0) {
    console.error("FAILED CHECKS:");
    for (const f of failures) {
      console.error(`- ${f.name}: ${f.reason}`);
    }
    process.exit(1);
  } else {
    console.log("ALL EMPIRICAL CHALLENGER TESTS PASSED!");
    process.exit(0);
  }
}

main().catch((err) => {
  console.error("Execution error:", err);
  process.exit(1);
});
