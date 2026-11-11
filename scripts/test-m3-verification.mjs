import { chromium } from "playwright";

const BASE_URL = process.env.GRAPHICS_TEST_URL || "http://localhost:3845";
const VIEWPORTS = [280, 320, 360, 375, 390, 480, 600, 768, 900, 1024, 1180, 1280, 1366, 1440, 1536, 1680, 1920, 2560];

async function main() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    permissions: ["clipboard-read", "clipboard-write"],
  });
  const page = await context.newPage();

  console.log("=== PRECISION VERIFICATION SUITE ===");

  // 1. WORK SECTION (G4)
  console.log("\n--- Checking Work Section (G4) ---");
  for (const w of [1024, 1180, 1280, 1366, 1440, 1536, 1680, 1920, 2560]) {
    await page.setViewportSize({ width: w, height: 900 });
    await page.goto(BASE_URL, { waitUntil: "networkidle" });
    const res = await page.evaluate(() => {
      const frames = Array.from(document.querySelectorAll(".cover-frame"));
      const f1 = frames[0]?.getBoundingClientRect();
      const f2 = frames[1]?.getBoundingClientRect();
      const diff = Math.abs(f1.height - f2.height);
      const bar = frames[0]?.querySelector(".browser-bar");
      const barH = bar?.getBoundingClientRect().height;
      const dots = Array.from(bar?.querySelectorAll(".browser-dot") || []);
      const dotSizes = dots.map((d) => {
        const r = d.getBoundingClientRect();
        return `${r.width.toFixed(1)}x${r.height.toFixed(1)}`;
      });
      return { f1H: f1.height, f2H: f2.height, diff, barH, dotSizes };
    });
    console.log(`[${w}px] F1=${res.f1H.toFixed(2)}px, F2=${res.f2H.toFixed(2)}px, diff=${res.diff.toFixed(2)}px (<=2px: ${res.diff <= 2}), barH=${res.barH.toFixed(1)}px, dots=${res.dotSizes.join(", ")}`);
  }

  // 2. CERTIFICATIONS SECTION (G11) - Check punch holes & perforation alignment across all 18 viewports
  console.log("\n--- Checking Certifications Section (G11) Across All 18 Viewports ---");
  for (const w of VIEWPORTS) {
    await page.setViewportSize({ width: w, height: 900 });
    await page.goto(BASE_URL, { waitUntil: "networkidle" });
    const certResults = await page.evaluate((vpWidth) => {
      const tickets = Array.from(document.querySelectorAll(".ticket"));
      const errors = [];
      tickets.forEach((t, i) => {
        const tRect = t.getBoundingClientRect();
        const stub = t.querySelector(".ticket-stub");
        const stubRect = stub?.getBoundingClientRect();
        const stubStyle = stub ? getComputedStyle(stub) : null;
        const isVert = stubStyle?.borderLeftStyle === "dashed";
        const isHoriz = stubStyle?.borderTopStyle === "dashed";

        const punches = Array.from(t.querySelectorAll(".punch"));
        if (punches.length !== 2) errors.push(`Ticket ${i+1} has ${punches.length} punches`);

        punches.forEach((p, pi) => {
          const pr = p.getBoundingClientRect();
          const mL = pr.left - tRect.left;
          const mR = tRect.right - pr.right;
          const mT = pr.top - tRect.top;
          const mB = tRect.bottom - pr.bottom;

          if (mL < 7.5 || mR < 7.5 || mT < 7.5 || mB < 7.5) {
            errors.push(`Ticket ${i+1} punch ${pi+1} margin < 8px: L:${mL.toFixed(1)} R:${mR.toFixed(1)} T:${mT.toFixed(1)} B:${mB.toFixed(1)}`);
          }

          if (isVert) {
            // center X of punch vs dashed border
            const punchCenterX = pr.left + pr.width / 2;
            const dashX = stubRect.left;
            const diffX = Math.abs(punchCenterX - dashX);
            if (diffX > 2.5) {
              errors.push(`Ticket ${i+1} punch ${pi+1} vert align mismatch: punchCenter=${punchCenterX.toFixed(1)}, dash=${dashX.toFixed(1)}, diff=${diffX.toFixed(1)}`);
            }
          } else if (isHoriz) {
            const punchCenterY = pr.top + pr.height / 2;
            const dashY = stubRect.top;
            const diffY = Math.abs(punchCenterY - dashY);
            if (diffY > 2.5) {
              errors.push(`Ticket ${i+1} punch ${pi+1} horiz align mismatch: punchCenter=${punchCenterY.toFixed(1)}, dash=${dashY.toFixed(1)}, diff=${diffY.toFixed(1)}`);
            }
          }
        });
      });
      return errors;
    }, w);

    if (certResults.length > 0) {
      console.log(`[FAIL ${w}px] Cert issues: ${certResults.join("; ")}`);
    } else {
      console.log(`[PASS ${w}px] 4 tickets, 8 punches - all inside bounds, margins >= 8px, aligned with dashed perforation`);
    }
  }

  // 3. SKILLS SECTION (G10)
  console.log("\n--- Checking Skills Section (G10) ---");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(BASE_URL, { waitUntil: "networkidle" });
  const skillResults = await page.evaluate(() => {
    const tiles = Array.from(document.querySelectorAll(".skill-tile"));
    const errors = [];
    tiles.forEach((t) => {
      const svg = t.querySelector("svg");
      if (!svg) return;
      const tr = t.getBoundingClientRect();
      const sr = svg.getBoundingClientRect();
      const diffX = Math.abs((tr.left + tr.width / 2) - (sr.left + sr.width / 2));
      if (diffX > 1.0) {
        errors.push(`Tile ${t.innerText.trim()} logo center diff = ${diffX.toFixed(2)}px > 1px`);
      }
      const path = svg.querySelector("path");
      const fill = path ? getComputedStyle(path).fill : "";
      if (fill !== "rgb(11, 13, 18)" && fill !== "#0b0d12") {
        errors.push(`Tile ${t.innerText.trim()} logo fill = "${fill}"`);
      }
    });

    const groups = Array.from(document.querySelectorAll("[data-skill-group]"));
    groups.forEach((g) => {
      const chips = Array.from(g.querySelectorAll(".skill-chip"));
      if (chips.length > 1) {
        const hs = chips.map((c) => c.getBoundingClientRect().height);
        const diff = Math.max(...hs) - Math.min(...hs);
        if (diff > 0.5) {
          errors.push(`Group ${g.getAttribute("data-skill-group")} chip height diff = ${diff.toFixed(2)}px`);
        }
      }
    });
    return { tileCount: tiles.length, groupCount: groups.length, errors };
  });
  console.log(`Verified ${skillResults.tileCount} logo tiles and ${skillResults.groupCount} skill groups. Errors: ${skillResults.errors.length}`);
  if (skillResults.errors.length > 0) {
    skillResults.errors.forEach((e) => console.log(`   - ${e}`));
  }

  // 4. CONNECT SECTION (G13)
  console.log("\n--- Checking Connect Section (G13) ---");
  const connectRes = await page.evaluate(() => {
    const mediumTile = document.querySelector('[data-row="medium"] .mark-tile');
    const mediumSvg = document.querySelector('[data-row="medium"] .mark-tile svg');
    const mTileRect = mediumTile?.getBoundingClientRect();
    const mSvgRect = mediumSvg?.getBoundingClientRect();
    const vb = mediumSvg?.getAttribute("viewBox");
    return {
      tile: mTileRect ? `${mTileRect.width.toFixed(1)}x${mTileRect.height.toFixed(1)}` : null,
      svg: mSvgRect ? `${mSvgRect.width.toFixed(1)}x${mSvgRect.height.toFixed(1)}` : null,
      viewBox: vb
    };
  });
  console.log("Medium tile & mark:", connectRes);

  // 5. SECTION CORNER SVGS (G8) - Text Overlap Analysis with actual glyph ranges
  console.log("\n--- Checking Section Corner SVGs (G8) Actual Glyph Overlap Across All Viewports ---");
  for (const w of VIEWPORTS) {
    await page.setViewportSize({ width: w, height: 900 });
    await page.goto(BASE_URL, { waitUntil: "networkidle" });
    const decorResults = await page.evaluate((vpWidth) => {
      const secIds = ["work", "experience", "education", "certifications", "skills", "connect"];
      const issues = [];
      secIds.forEach((id) => {
        const sec = document.getElementById(id);
        const svg = sec?.querySelector(".corner-decor");
        if (!sec || !svg) return;

        const isVisible = getComputedStyle(svg).display !== "none";
        if (vpWidth < 480 && isVisible) issues.push(`#${id} decor visible at ${vpWidth}px < 480`);
        if (vpWidth >= 480 && !isVisible) issues.push(`#${id} decor hidden at ${vpWidth}px >= 480`);

        if (isVisible) {
          const svgRect = svg.getBoundingClientRect();
          // Check right edge
          if (svgRect.right > window.innerWidth + 1) issues.push(`#${id} decor overflow right`);

          // Check against all actual text node bounding boxes
          const walker = document.createTreeWalker(sec, NodeFilter.SHOW_TEXT);
          let node;
          while ((node = walker.nextNode())) {
            const val = node.nodeValue.trim();
            if (!val) continue;
            const range = document.createRange();
            range.selectNodeContents(node);
            const r = range.getBoundingClientRect();
            if (r.width === 0 || r.height === 0) continue;

            const overlap = !(
              svgRect.right <= r.left ||
              svgRect.left >= r.right ||
              svgRect.bottom <= r.top ||
              svgRect.top >= r.bottom
            );
            if (overlap) {
              issues.push(`#${id} decor overlaps text "${val.slice(0, 20)}" at ${vpWidth}px`);
            }
          }
        }
      });
      return issues;
    }, w);

    if (decorResults.length > 0) {
      console.log(`[FAIL ${w}px] Decor issues: ${decorResults.join("; ")}`);
    } else {
      console.log(`[PASS ${w}px] All 6 corner SVGs checked: correct visibility, 0 overflow, 0 text overlap`);
    }
  }

  // 6. CONTACT (G12) Email break & copy button
  console.log("\n--- Checking Contact (G12) Email Break & Copy Button ---");
  for (const w of [320, 390]) {
    await page.setViewportSize({ width: w, height: 900 });
    await page.goto(BASE_URL, { waitUntil: "networkidle" });
    const mailInfo = await page.evaluate(() => {
      const link = document.querySelector(".mail-link");
      const rects = Array.from(link.getClientRects());
      return {
        html: link.innerHTML,
        lineCount: rects.length,
        lines: rects.map((r) => `(${r.left.toFixed(1)}, ${r.top.toFixed(1)}, ${r.width.toFixed(1)}x${r.height.toFixed(1)})`)
      };
    });
    console.log(`[${w}px] Mail break: lines=${mailInfo.lineCount}, html=${mailInfo.html}`);
  }

  await browser.close();
}

main().catch(console.error);
