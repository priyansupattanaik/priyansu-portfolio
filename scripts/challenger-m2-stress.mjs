import http from "node:http";
import net from "node:net";
import path from "node:path";
import next from "next";
import { chromium } from "playwright";

const root = process.cwd();
const VIEWPORTS = [280, 320, 360, 375, 390, 480, 600, 768, 900, 1024, 1180, 1280, 1366, 1440, 1536, 1680, 1920, 2560];
const BOUNDARY_VIEWPORTS = [281, 319, 389, 479, 481, 767, 1023, 1025, 1179, 1279, 1439, 1441, 2559];

async function checkPort(port) {
  return new Promise((resolve) => {
    const s = net.createConnection({ port, host: "127.0.0.1" }, () => {
      s.end();
      resolve(true);
    });
    s.on("error", () => resolve(false));
  });
}

async function getBaseUrl() {
  const app = next({ dev: false, dir: root });
  await app.prepare();
  const server = http.createServer((req, res) => app.getRequestHandler()(req, res));
  await new Promise((resolve) => server.listen(0, resolve));
  const port = server.address().port;
  return { baseUrl: `http://localhost:${port}`, close: () => server.close() };
}

async function runEmpiricalStressTest() {
  console.log("===============================================================");
  console.log("  EMPIRICAL CHALLENGER STRESS HARNESS — MILESTONE 2 ITERATION 3");
  console.log("===============================================================");

  const { baseUrl, close } = await getBaseUrl();
  console.log(`Target URL: ${baseUrl}`);

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  const results = {
    g8Viewports: [],
    g8Boundaries: [],
    g9Viewports: [],
    heroTypography: [],
    adversarialSway: [],
    adversarialZoom: [],
    adversarialReducedMotion: [],
    textOverlap: [],
    failures: [],
  };

  try {
    // -----------------------------------------------------------------
    // 1. G8 Verification: 18 Viewports
    // -----------------------------------------------------------------
    console.log("\n>>> Probing G8 across all 18 specified viewports...");
    for (const width of VIEWPORTS) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(baseUrl, { waitUntil: "networkidle" });
      await page.waitForTimeout(200);

      const data = await page.evaluate((vpWidth) => {
        const svg = document.querySelector("svg.hero-cluster");
        const hero = document.querySelector("#hero");
        const doc = document.documentElement;

        if (!svg || !hero) {
          return { error: "svg.hero-cluster or #hero not found" };
        }

        const svgRect = svg.getBoundingClientRect();
        const heroRect = hero.getBoundingClientRect();
        const docScrollWidth = doc.scrollWidth;

        const svgArea = svgRect.width * svgRect.height;
        const heroArea = heroRect.width * heroRect.height;
        const areaRatio = svgArea / heroArea;

        const hasHorizontalOverflow = svgRect.right > vpWidth + 1 || docScrollWidth > vpWidth + 1;
        const mobileExceedsArea = vpWidth < 768 && areaRatio > 0.45;

        return {
          vpWidth,
          svgWidth: svgRect.width,
          svgHeight: svgRect.height,
          svgRight: svgRect.right,
          heroWidth: heroRect.width,
          heroHeight: heroRect.height,
          svgArea,
          heroArea,
          areaRatio,
          areaRatioPercent: (areaRatio * 100).toFixed(2) + "%",
          docScrollWidth,
          hasHorizontalOverflow,
          mobileExceedsArea,
          dataDecor: svg.hasAttribute("data-decor"),
          ariaHidden: svg.getAttribute("aria-hidden"),
          focusable: svg.getAttribute("focusable"),
          pointerEvents: getComputedStyle(svg).pointerEvents,
        };
      }, width);

      results.g8Viewports.push(data);

      if (data.hasHorizontalOverflow) {
        results.failures.push(`G8 Overflow at ${width}px: right edge ${data.svgRight} > ${width} or docScrollWidth ${data.docScrollWidth} > ${width}`);
      }
      if (data.mobileExceedsArea) {
        results.failures.push(`G8 Mobile Area Exceeded at ${width}px: ${data.areaRatioPercent} > 45%`);
      }
      if (!data.dataDecor || data.ariaHidden !== "true" || data.focusable !== "false" || data.pointerEvents !== "none") {
        results.failures.push(`G8 Attribute mismatch at ${width}px: decor=${data.dataDecor}, aria=${data.ariaHidden}, focus=${data.focusable}, pe=${data.pointerEvents}`);
      }

      console.log(`  [${width}px] width=${data.svgWidth.toFixed(1)}px right=${data.svgRight.toFixed(1)}px area=${data.areaRatioPercent} overflow=${data.hasHorizontalOverflow ? "FAIL" : "NONE"} areaCap=${data.mobileExceedsArea ? "FAIL" : "PASS"}`);
    }

    // -----------------------------------------------------------------
    // 1b. G8 Boundary / Intermediate Viewports Stress
    // -----------------------------------------------------------------
    console.log("\n>>> Probing G8 across boundary & intermediate viewports...");
    for (const width of BOUNDARY_VIEWPORTS) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(baseUrl, { waitUntil: "networkidle" });
      await page.waitForTimeout(150);

      const data = await page.evaluate((vpWidth) => {
        const svg = document.querySelector("svg.hero-cluster");
        const hero = document.querySelector("#hero");
        const doc = document.documentElement;

        const svgRect = svg.getBoundingClientRect();
        const heroRect = hero.getBoundingClientRect();
        const docScrollWidth = doc.scrollWidth;

        const svgArea = svgRect.width * svgRect.height;
        const heroArea = heroRect.width * heroRect.height;
        const areaRatio = svgArea / heroArea;

        const hasHorizontalOverflow = svgRect.right > vpWidth + 1 || docScrollWidth > vpWidth + 1;
        const mobileExceedsArea = vpWidth < 768 && areaRatio > 0.45;

        return {
          vpWidth,
          svgWidth: svgRect.width,
          svgRight: svgRect.right,
          docScrollWidth,
          areaRatioPercent: (areaRatio * 100).toFixed(2) + "%",
          hasHorizontalOverflow,
          mobileExceedsArea,
        };
      }, width);

      results.g8Boundaries.push(data);

      if (data.hasHorizontalOverflow) {
        results.failures.push(`G8 Boundary Overflow at ${width}px: right edge ${data.svgRight} > ${width} or docScrollWidth ${data.docScrollWidth} > ${width}`);
      }
      if (data.mobileExceedsArea) {
        results.failures.push(`G8 Boundary Area Exceeded at ${width}px: ${data.areaRatioPercent} > 45%`);
      }

      console.log(`  [${width}px] right=${data.svgRight.toFixed(1)}px area=${data.areaRatioPercent} overflow=${data.hasHorizontalOverflow ? "FAIL" : "NONE"}`);
    }

    // -----------------------------------------------------------------
    // 1c. G8 Decorative Text Overlap Audit
    // -----------------------------------------------------------------
    console.log("\n>>> Probing G8 decorative text intersection across all 18 viewports...");
    for (const width of VIEWPORTS) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(baseUrl, { waitUntil: "networkidle" });
      await page.waitForTimeout(150);

      const overlapData = await page.evaluate((vpWidth) => {
        const svg = document.querySelector("svg.hero-cluster");
        if (!svg) return { textIntersects: false, items: [] };

        const svgRect = svg.getBoundingClientRect();
        const textElements = Array.from(document.querySelectorAll("#hero .hero-copy h1, #hero .hero-copy p, #hero .hero-copy a, #hero .hero-copy span.pill"));
        
        const collisions = [];
        for (const el of textElements) {
          const r = el.getBoundingClientRect();
          // Check rectangle intersection
          const intersects = !(
            svgRect.right < r.left ||
            svgRect.left > r.right ||
            svgRect.bottom < r.top ||
            svgRect.top > r.bottom
          );
          if (intersects && r.width > 0 && r.height > 0) {
            collisions.push({
              tag: el.tagName,
              text: el.textContent?.trim().slice(0, 30),
              svgRect: { left: svgRect.left, right: svgRect.right, top: svgRect.top, bottom: svgRect.bottom },
              textRect: { left: r.left, right: r.right, top: r.top, bottom: r.bottom },
            });
          }
        }

        return { vpWidth, hasCollisions: collisions.length > 0, collisions };
      }, width);

      results.textOverlap.push(overlapData);
      if (overlapData.hasCollisions) {
        results.failures.push(`G8 Text Overlap at ${width}px: ${overlapData.collisions.map(c => c.text).join(", ")}`);
        console.error(`  [FAIL] Text overlap at ${width}px:`, overlapData.collisions);
      } else {
        console.log(`  [${width}px] Zero decorative text intersection: PASS`);
      }
    }

    // -----------------------------------------------------------------
    // 2. G9 Verification: Badge Photo Alignment across 18 Viewports
    // -----------------------------------------------------------------
    console.log("\n>>> Probing G9 badge photo container vs image across all 18 viewports...");
    for (const width of VIEWPORTS) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(baseUrl, { waitUntil: "networkidle" });
      await page.waitForTimeout(200);

      // Disable sway for resting geometry precision
      await page.addStyleTag({ content: ".badge-sway { animation: none !important; transform: none !important; }" });

      const data = await page.evaluate((vpWidth) => {
        const photoContainer = document.querySelector(".badge-photo");
        const photo = document.querySelector(".badge-id-photo, .badge-photo img");
        const slot = document.querySelector("#badge-slot, [data-slot]");
        const strip = document.querySelector(".badge-strip");
        const name = document.querySelector(".badge-name");
        const role = document.querySelector(".badge-role");
        const barcode = document.querySelector(".barcode");
        const cluster = document.querySelector(".hero-cluster");
        const badge = document.querySelector(".badge-parallax, .badge");

        if (!photoContainer || !photo || !slot || !strip) {
          return { error: "Missing badge elements" };
        }

        const cRect = photoContainer.getBoundingClientRect();
        const pRect = photo.getBoundingClientRect();
        const slotRect = slot.getBoundingClientRect();
        const stripRect = strip.getBoundingClientRect();

        const deltaW = Math.abs(pRect.width - cRect.width);
        const deltaH = Math.abs(pRect.height - cRect.height);

        const slotInsideStrip = slotRect.top >= stripRect.top - 1.5 && slotRect.bottom <= stripRect.bottom + 1.5;
        const slotOverlapsPhoto = slotRect.bottom > cRect.top;

        const clusterZ = parseInt(getComputedStyle(cluster).zIndex || "0", 10) || 0;
        const badgeZ = parseInt(getComputedStyle(badge).zIndex || "1", 10) || 1;

        return {
          vpWidth,
          container: { width: cRect.width, height: cRect.height },
          photo: { width: pRect.width, height: pRect.height },
          deltaW,
          deltaH,
          photoMatchesContainer: deltaW <= 1.0 && deltaH <= 1.0,
          slotInsideStrip,
          slotOverlapsPhoto,
          clusterBehindBadge: badgeZ > clusterZ,
          hasBarcode: Boolean(barcode),
          isUppercaseName: name?.textContent?.trim() === name?.textContent?.trim().toUpperCase(),
          roleText: role?.textContent?.trim(),
        };
      }, width);

      results.g9Viewports.push(data);

      if (!data.photoMatchesContainer) {
        results.failures.push(`G9 Photo mismatch at ${width}px: deltaW=${data.deltaW.toFixed(4)}px deltaH=${data.deltaH.toFixed(4)}px (container: ${data.container.width}x${data.container.height}, photo: ${data.photo.width}x${data.photo.height})`);
      }
      if (!data.slotInsideStrip || data.slotOverlapsPhoto) {
        results.failures.push(`G9 Slot position error at ${width}px: inside=${data.slotInsideStrip}, overlaps=${data.slotOverlapsPhoto}`);
      }
      if (!data.clusterBehindBadge) {
        results.failures.push(`G9 Stacking error at ${width}px: cluster not behind badge`);
      }

      console.log(`  [${width}px] container=(${data.container.width.toFixed(2)}x${data.container.height.toFixed(2)}) photo=(${data.photo.width.toFixed(2)}x${data.photo.height.toFixed(2)}) deltaH=${data.deltaH.toFixed(4)}px deltaW=${data.deltaW.toFixed(4)}px -> ${data.photoMatchesContainer ? "PASS" : "FAIL"}`);
    }

    // -----------------------------------------------------------------
    // 3. Hero Typography Clamp & Layout
    // -----------------------------------------------------------------
    console.log("\n>>> Probing Hero Typography clamp & layout across all 18 viewports...");
    for (const width of VIEWPORTS) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(baseUrl, { waitUntil: "networkidle" });
      await page.waitForTimeout(150);

      const typoData = await page.evaluate((vpWidth) => {
        const name = document.querySelector("[data-hero-name]");
        const copyCol = document.querySelector(".hero-copy");
        const doc = document.documentElement;

        if (!name || !copyCol) return { error: "Hero name or copy not found" };

        const nameStyle = getComputedStyle(name);
        const fontSize = parseFloat(nameStyle.fontSize);
        const nameRect = name.getBoundingClientRect();
        const copyRect = copyCol.getBoundingClientRect();

        const overflowCopy = nameRect.right > copyRect.right + 2;
        const pageOverflow = doc.scrollWidth > vpWidth + 1;

        return {
          vpWidth,
          fontSize,
          fontSizePx: fontSize.toFixed(2) + "px",
          nameWidth: nameRect.width,
          copyWidth: copyRect.width,
          overflowCopy,
          pageOverflow,
          line1: name.querySelector(".hero-line:nth-child(1)")?.textContent?.trim(),
          line2: name.querySelector(".hero-line-2")?.textContent?.trim(),
        };
      }, width);

      results.heroTypography.push(typoData);

      if (width === 1440 && typoData.fontSize < 144) {
        results.failures.push(`Typography clamp at 1440px is ${typoData.fontSize}px (< 144px target)`);
      }
      if (typoData.pageOverflow) {
        results.failures.push(`Typography caused horizontal overflow at ${width}px`);
      }

      console.log(`  [${width}px] font-size=${typoData.fontSizePx} nameWidth=${typoData.nameWidth.toFixed(1)}px / copyWidth=${typoData.copyWidth.toFixed(1)}px pageOverflow=${typoData.pageOverflow ? "FAIL" : "NONE"}`);
    }

    // -----------------------------------------------------------------
    // 4. Adversarial Stress: Sway Motion at Small Viewports
    // -----------------------------------------------------------------
    console.log("\n>>> Adversarial Stress: Sway Animation across mobile viewports (280px to 480px)...");
    for (const width of [280, 320, 360, 375, 390, 480]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(baseUrl, { waitUntil: "networkidle" });
      
      // Let animation run for 1 second, sample 5 times
      let maxScrollWidth = 0;
      for (let s = 0; s < 5; s++) {
        await page.waitForTimeout(200);
        const sw = await page.evaluate(() => document.documentElement.scrollWidth);
        if (sw > maxScrollWidth) maxScrollWidth = sw;
      }

      const swayOverflow = maxScrollWidth > width + 1;
      results.adversarialSway.push({ width, maxScrollWidth, swayOverflow });
      if (swayOverflow) {
        results.failures.push(`Adversarial Sway caused overflow at ${width}px: maxScrollWidth ${maxScrollWidth} > ${width}`);
      }
      console.log(`  [${width}px] maxScrollWidth during sway=${maxScrollWidth}px overflow=${swayOverflow ? "FAIL" : "NONE"}`);
    }

    // -----------------------------------------------------------------
    // 5. Adversarial Stress: Browser Zoom (125%, 150%, 200%)
    // -----------------------------------------------------------------
    console.log("\n>>> Adversarial Stress: Browser Zoom (125%, 150%, 200%) at 1440px and 390px...");
    for (const vp of [{ w: 1440, h: 900 }, { w: 390, h: 844 }]) {
      for (const zoom of [1.25, 1.5, 2.0]) {
        await page.setViewportSize({ width: Math.round(vp.w / zoom), height: Math.round(vp.h / zoom) });
        await page.goto(baseUrl, { waitUntil: "networkidle" });
        await page.waitForTimeout(200);

        const zoomData = await page.evaluate((z) => {
          const doc = document.documentElement;
          const svg = document.querySelector("svg.hero-cluster");
          const photoContainer = document.querySelector(".badge-photo");
          const photo = document.querySelector(".badge-id-photo");

          const docSw = doc.scrollWidth;
          const vpW = window.innerWidth;
          const overflow = docSw > vpW + 2;

          let photoDelta = 0;
          if (photoContainer && photo) {
            const cr = photoContainer.getBoundingClientRect();
            const pr = photo.getBoundingClientRect();
            photoDelta = Math.abs(pr.height - cr.height);
          }

          return {
            zoom: z,
            docSw,
            vpW,
            overflow,
            photoDelta,
          };
        }, zoom);

        results.adversarialZoom.push({ ...zoomData, baseWidth: vp.w });
        if (zoomData.overflow) {
          results.failures.push(`Adversarial Zoom ${zoom * 100}% at ${vp.w}px caused overflow: docSw ${zoomData.docSw} > ${zoomData.vpW}`);
        }
        console.log(`  [${vp.w}px @ ${zoom * 100}% zoom] vpW=${zoomData.vpW} docSw=${zoomData.docSw} overflow=${zoomData.overflow ? "FAIL" : "NONE"} photoDelta=${zoomData.photoDelta.toFixed(3)}px`);
      }
    }

    // -----------------------------------------------------------------
    // 6. Adversarial Stress: prefers-reduced-motion
    // -----------------------------------------------------------------
    console.log("\n>>> Adversarial Stress: prefers-reduced-motion: reduce...");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(baseUrl, { waitUntil: "networkidle" });
    await page.waitForTimeout(300);

    const rmData = await page.evaluate(() => {
      const sway = document.querySelector(".badge-sway");
      const swayStyle = sway ? getComputedStyle(sway).animationName : "none";
      const cluster = document.querySelector(".hero-cluster");
      return {
        swayAnimation: swayStyle,
        isStatic: swayStyle === "none" || swayStyle === "",
      };
    });

    results.adversarialReducedMotion.push(rmData);
    if (!rmData.isStatic) {
      results.failures.push(`Reduced motion failed: badge-sway animation is "${rmData.swayAnimation}" (expected none)`);
    }
    console.log(`  prefers-reduced-motion: reduce -> badge-sway animation: "${rmData.swayAnimation}" -> ${rmData.isStatic ? "PASS (Static)" : "FAIL"}`);

  } finally {
    await browser.close();
    close();
  }

  console.log("\n===============================================================");
  console.log(`  STRESS HARNESS COMPLETE: ${results.failures.length} FAILURES FOUND`);
  console.log("===============================================================\n");

  if (results.failures.length > 0) {
    console.error("FAILURES DETECTED:");
    for (const f of results.failures) {
      console.error(`- ${f}`);
    }
    process.exit(1);
  } else {
    console.log("ALL EMPIRICAL CHALLENGER STRESS TESTS PASSED WITH 0 FAILURES!");
    process.exit(0);
  }
}

runEmpiricalStressTest().catch((err) => {
  console.error("Fatal test error:", err);
  process.exit(1);
});
