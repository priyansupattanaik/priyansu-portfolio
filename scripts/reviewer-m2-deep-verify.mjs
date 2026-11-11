import { chromium } from "playwright";

const VIEWPORTS = [280, 320, 360, 375, 390, 480, 600, 768, 900, 1024, 1180, 1280, 1366, 1440, 1536, 1680, 1920, 2560];
const baseUrl = "http://127.0.0.1:3492";

async function run() {
  console.log("=== Reviewer Deep Adversarial Verification of M2 Remediation ===");
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  const consoleErrors = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("pageerror", (err) => {
    consoleErrors.push(err.message);
  });

  const results = [];
  let allPass = true;

  // Disable sway animation for deterministic resting measurements
  await page.goto(baseUrl, { waitUntil: "networkidle" });
  await page.addStyleTag({
    content: `
      .badge-sway { animation: none !important; transform: none !important; }
      * { animation-play-state: paused !important; }
    `,
  });

  for (const width of VIEWPORTS) {
    await page.setViewportSize({ width, height: 900 });
    await page.waitForTimeout(100);

    const data = await page.evaluate((vpW) => {
      // 1. Hero Cluster checks
      const svg = document.querySelector("svg.hero-cluster");
      const heroSec = document.querySelector("#hero, section");
      const svgBox = svg ? svg.getBoundingClientRect() : null;
      const secBox = heroSec ? heroSec.getBoundingClientRect() : null;

      let clusterData = null;
      if (svg && svgBox && secBox) {
        const svgArea = svgBox.width * svgBox.height;
        const secArea = secBox.width * secBox.height;
        const areaRatio = svgArea / secArea;
        const maxCap = 0.45; // 45% cap
        clusterData = {
          width: svgBox.width,
          height: svgBox.height,
          right: svgBox.right,
          left: svgBox.left,
          viewportWidth: vpW,
          overflowRight: svgBox.right > vpW + 0.5,
          areaRatioPercent: areaRatio * 100,
          areaExceedsCap: areaRatio > maxCap + 0.005,
          ariaHidden: svg.getAttribute("aria-hidden"),
          focusable: svg.getAttribute("focusable"),
          pointerEvents: getComputedStyle(svg).pointerEvents,
          zIndex: getComputedStyle(svg).zIndex,
        };
      }

      // 2. Badge Photo & Meta checks
      const photoBox = document.querySelector(".badge-photo");
      const photoImg = document.querySelector(".badge-photo img, .badge-id-photo");
      const meta = document.querySelector(".badge-meta");
      const strip = document.querySelector(".badge-strip");
      const slot = document.querySelector("#badge-slot");
      const badge = document.querySelector(".badge");

      let badgeData = null;
      if (photoBox && photoImg && meta && strip && slot && badge) {
        const cRect = photoBox.getBoundingClientRect();
        const pRect = photoImg.getBoundingClientRect();
        const mRect = meta.getBoundingClientRect();
        const sRect = strip.getBoundingClientRect();
        const slotRect = slot.getBoundingClientRect();

        const cStyle = getComputedStyle(photoBox);
        const mStyle = getComputedStyle(meta);

        const deltaH = Math.abs(pRect.height - cRect.height);
        const deltaW = Math.abs(pRect.width - cRect.width);

        badgeData = {
          containerW: cRect.width,
          containerH: cRect.height,
          photoW: pRect.width,
          photoH: pRect.height,
          deltaH,
          deltaW,
          heightMatchWithin1px: deltaH <= 1.0,
          widthMatchWithin1px: deltaW <= 1.0,
          photoBorderBottom: cStyle.borderBottomWidth,
          metaBorderTop: mStyle.borderTopWidth,
          metaBorderTopColor: mStyle.borderTopColor,
          slotInsideStrip: slotRect.top >= sRect.top - 1 && slotRect.bottom <= sRect.bottom + 1,
          slotOverlapsPhoto: slotRect.bottom > cRect.top,
          badgeZ: getComputedStyle(badge).zIndex,
        };
      }

      // 3. Hero Name Font Size
      const heroName = document.querySelector("[data-hero-name], .hero-name");
      const heroFontSize = heroName ? parseFloat(getComputedStyle(heroName).fontSize) : 0;

      return {
        width: vpW,
        cluster: clusterData,
        badge: badgeData,
        heroFontSize,
      };
    }, width);

    // Evaluate findings
    const f1Ok = !data.cluster.overflowRight && !data.cluster.areaExceedsCap;
    const f2Ok = data.badge.heightMatchWithin1px && data.badge.metaBorderTop === "2px";

    if (!f1Ok || !f2Ok) allPass = false;

    results.push({
      width,
      f1Ok,
      f2Ok,
      ...data,
    });

    console.log(
      `VP ${width}px | Cluster Right: ${data.cluster.right.toFixed(1)}px (<= ${width}) [${!data.cluster.overflowRight ? "PASS" : "FAIL"}], Area: ${data.cluster.areaRatioPercent.toFixed(1)}% (<= 45%) [${!data.cluster.areaExceedsCap ? "PASS" : "FAIL"}] | Badge DeltaH: ${data.badge.deltaH.toFixed(4)}px (<= 1.0) [${data.badge.heightMatchWithin1px ? "PASS" : "FAIL"}], MetaBorderTop: ${data.badge.metaBorderTop} [${data.badge.metaBorderTop === "2px" ? "PASS" : "FAIL"}]`
    );
  }

  // Specific check at 1440px for hero font size
  const r1440 = results.find((r) => r.width === 1440);
  const heroFontPass = r1440 && r1440.heroFontSize >= 144;
  console.log(`\nHero Name Font Size at 1440px: ${r1440.heroFontSize.toFixed(1)}px (>= 144px) [${heroFontPass ? "PASS" : "FAIL"}]`);

  // Check console errors
  console.log(`Console Errors encountered: ${consoleErrors.length}`);
  if (consoleErrors.length > 0) {
    console.error("Console Errors:", consoleErrors);
  }

  await browser.close();

  console.log("\n=== Final Verification Status ===");
  console.log(`All 18 Viewports Finding 1 (G8 / R3) & Finding 2 (G9) PASSED: ${allPass && heroFontPass}`);

  if (!allPass || !heroFontPass || consoleErrors.length > 0) {
    process.exit(1);
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
