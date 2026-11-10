import { chromium } from "playwright";
import { createTestServer, VIEWPORTS } from "./graphics-test.mjs";

async function runEmpiricalStress() {
  console.log("=== EMPIRICAL CHALLENGER ITERATION 5 VERIFICATION ===");

  const { baseUrl, close } = await createTestServer();
  console.log(`Connected to test server at ${baseUrl}`);

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    permissions: ["clipboard-read", "clipboard-write"],
  });
  const page = await context.newPage();

  const report = {
    contactCopyLifecycle: null,
    contactRapidClicks: null,
    contactButtonHeights: [],
    emailBreaks: [],
    envelopeVisibility: [],
    workRow1: [],
    ticketPunches: [],
    skillsLogosAndChips: [],
    connectMediumAndArrow: null,
    cornerSvgs: [],
    failures: [],
  };

  try {
    // =========================================================================
    // 1. CONTACT COPY BUTTON: POST-CLICK LIFECYCLE (50ms, 250ms, 450ms, 1250ms)
    // =========================================================================
    console.log("\n[1] Testing Contact Copy Button Lifecycle (Single Click)...");
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(baseUrl, { waitUntil: "networkidle" });

    const copyBtn = page.locator("#contact button.copy-btn, .contact-action button.copy-btn");
    const count = await copyBtn.count();
    if (count === 0) {
      report.failures.push("Contact copy button (.copy-btn) not found in DOM");
      console.error("FAIL: Contact copy button not found");
    } else {
      const initialText = (await copyBtn.innerText()).trim();
      console.log(`  Initial text: "${initialText}"`);

      // Record lifecycle post-click
      await copyBtn.click();
      await page.waitForTimeout(50);
      const textAt50 = (await copyBtn.innerText()).trim();
      console.log(`  At 50ms: "${textAt50}" (expected "Copied")`);

      await page.waitForTimeout(200); // 250ms total
      const textAt250 = (await copyBtn.innerText()).trim();
      console.log(`  At 250ms: "${textAt250}" (expected "Copied")`);

      await page.waitForTimeout(200); // 450ms total
      const textAt450 = (await copyBtn.innerText()).trim();
      console.log(`  At 450ms: "${textAt450}" (expected "Copied")`);

      await page.waitForTimeout(550); // 1000ms total
      const textAt1000 = (await copyBtn.innerText()).trim();
      console.log(`  At 1000ms: "${textAt1000}" (expected "Copied")`);

      await page.waitForTimeout(250); // 1250ms total
      const textAt1250 = (await copyBtn.innerText()).trim();
      console.log(`  At 1250ms: "${textAt1250}" (expected "Copy")`);

      report.contactCopyLifecycle = {
        initial: initialText,
        at50: textAt50,
        at250: textAt250,
        at450: textAt450,
        at1000: textAt1000,
        at1250: textAt1250,
      };

      if (textAt50 !== "Copied") {
        report.failures.push(`Copy button at 50ms was "${textAt50}", expected "Copied"`);
      }
      if (textAt250 !== "Copied") {
        report.failures.push(`Copy button at 250ms was "${textAt250}", expected "Copied"`);
      }
      if (textAt450 !== "Copied") {
        report.failures.push(`Copy button at 450ms was "${textAt450}", expected "Copied"`);
      }
      if (textAt1000 !== "Copied") {
        report.failures.push(`Copy button at 1000ms was "${textAt1000}", expected "Copied"`);
      }
      if (textAt1250 !== "Copy") {
        report.failures.push(`Copy button at 1250ms was "${textAt1250}", expected "Copy"`);
      }

      // =======================================================================
      // 1B. RAPID CLICKS STRESS TEST (5 rapid clicks, debounce & reset)
      // =======================================================================
      console.log("\n[1B] Testing Contact Copy Button Rapid Clicks (Debounce / Timer Stacking)...");
      // Wait for button to be idle
      await page.waitForTimeout(300);
      for (let i = 1; i <= 5; i++) {
        await copyBtn.click();
        await page.waitForTimeout(60);
      }
      // 300ms elapsed since first click, 0ms since 5th click
      await page.waitForTimeout(100); // 100ms after last click
      const textRapid100 = (await copyBtn.innerText()).trim();
      console.log(`  At 100ms after 5th click: "${textRapid100}" (expected "Copied")`);

      await page.waitForTimeout(400); // 500ms after last click
      const textRapid500 = (await copyBtn.innerText()).trim();
      console.log(`  At 500ms after 5th click: "${textRapid500}" (expected "Copied")`);

      await page.waitForTimeout(800); // 1300ms after last click
      const textRapid1300 = (await copyBtn.innerText()).trim();
      console.log(`  At 1300ms after 5th click: "${textRapid1300}" (expected "Copy")`);

      report.contactRapidClicks = {
        at100: textRapid100,
        at500: textRapid500,
        at1300: textRapid1300,
      };

      if (textRapid100 !== "Copied") {
        report.failures.push(`Rapid clicks: text at 100ms post-click was "${textRapid100}", expected "Copied"`);
      }
      if (textRapid500 !== "Copied") {
        report.failures.push(`Rapid clicks: text at 500ms post-click was "${textRapid500}", expected "Copied"`);
      }
      if (textRapid1300 !== "Copy") {
        report.failures.push(`Rapid clicks: text at 1300ms post-click was "${textRapid1300}", expected "Copy"`);
      }
    }

    // =========================================================================
    // 2. MULTI-VIEWPORT VERIFICATION ACROSS ALL 18 VIEWPORTS
    // =========================================================================
    console.log(`\n[2] Stress Testing Across All ${VIEWPORTS.length} Viewports...`);

    for (const width of VIEWPORTS) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(baseUrl, { waitUntil: "networkidle" });

      // Trigger reveals
      const scrollHeight = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y <= scrollHeight; y += 500) {
        await page.evaluate((top) => window.scrollTo(0, top), y);
        await page.waitForTimeout(20);
      }
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(100);

      const vpData = await page.evaluate((vpWidth) => {
        const issues = [];

        // --- A. CONTACT BUTTON COMPUTED HEIGHT (>= 44px) ---
        const btn = document.querySelector("#contact button.copy-btn, .contact-action button.copy-btn, button.copy-btn");
        let btnH = null;
        if (!btn) {
          issues.push(`Copy button not found at ${vpWidth}px`);
        } else {
          const r = btn.getBoundingClientRect();
          btnH = r.height;
          if (btnH < 43.5) {
            issues.push(`Copy button height ${btnH.toFixed(2)}px < 44px at ${vpWidth}px`);
          }
        }

        // --- B. EMAIL BREAK RULE (>= 320px breaks only before @ or not at all) ---
        let emailBreakInfo = null;
        const mailLink = document.querySelector(".mail-link");
        if (mailLink && vpWidth >= 320) {
          const clientRects = Array.from(mailLink.getClientRects());
          const lineCount = clientRects.length;
          const innerHtml = mailLink.innerHTML;
          emailBreakInfo = { lineCount, innerHtml };

          if (lineCount > 1) {
            // Check that innerHTML has <wbr> before @
            if (!innerHtml.includes("<wbr") && !innerHtml.includes("&shy;")) {
              issues.push(`Email wrapped onto ${lineCount} lines at ${vpWidth}px without <wbr> before @`);
            }
          }
        }

        // --- C. DECORATIVE ENVELOPE (hidden below 1024px, visible >= 1024px) ---
        const envelope = document.querySelector(".contact-envelope");
        let envelopeVisible = false;
        if (envelope) {
          const style = getComputedStyle(envelope);
          envelopeVisible = style.display !== "none" && style.visibility !== "hidden";
          if (vpWidth < 1024 && envelopeVisible) {
            issues.push(`Contact envelope visible at ${vpWidth}px (< 1024px)`);
          } else if (vpWidth >= 1024 && !envelopeVisible) {
            issues.push(`Contact envelope hidden at ${vpWidth}px (>= 1024px)`);
          }
        }

        // --- D. WORK SECTION ROW 1 (>= 1024px height match <= 2px, 28px bar, >=20px caption, >=36px pill) ---
        let workRowData = null;
        const mediaFrames = Array.from(document.querySelectorAll(".cover-frame"));
        if (mediaFrames.length >= 2) {
          const f1R = mediaFrames[0].getBoundingClientRect();
          const f2R = mediaFrames[1].getBoundingClientRect();
          const diffH = Math.abs(f1R.height - f2R.height);

          const bar = mediaFrames[0].querySelector(".browser-bar");
          const barH = bar ? bar.getBoundingClientRect().height : null;
          const dots = bar ? Array.from(bar.querySelectorAll(".browser-dot")) : [];
          const dotsValid = dots.length === 3 && dots.every((d) => {
            const dr = d.getBoundingClientRect();
            return Math.abs(dr.width - 8) <= 1.5 && Math.abs(dr.height - 8) <= 1.5;
          });

          workRowData = { f1H: f1R.height, f2H: f2R.height, diffH, barH, dotsCount: dots.length, dotsValid };

          if (vpWidth >= 1024) {
            if (diffH > 2.0) {
              issues.push(`Work row 1 height mismatch: F1=${f1R.height.toFixed(1)}px, F2=${f2R.height.toFixed(1)}px, diff=${diffH.toFixed(2)}px > 2px at ${vpWidth}px`);
            }
          }

          if (barH && Math.abs(barH - 28) > 2.0) {
            issues.push(`Browser bar height ${barH.toFixed(1)}px != 28px (+/-2px) at ${vpWidth}px`);
          }
          if (!dotsValid) {
            issues.push(`Browser dots invalid at ${vpWidth}px (count=${dots.length}, valid=${dotsValid})`);
          }
        }

        // Caption spacing & pill links
        const captions = Array.from(document.querySelectorAll(".project .caption"));
        captions.forEach((cap, idx) => {
          const prev = cap.previousElementSibling;
          if (prev) {
            const spacing = cap.getBoundingClientRect().top - prev.getBoundingClientRect().bottom;
            if (spacing < 19.5) {
              issues.push(`Project caption ${idx + 1} top spacing ${spacing.toFixed(1)}px < 20px at ${vpWidth}px`);
            }
          }
        });

        const pillLinks = Array.from(document.querySelectorAll(".project .pill, .project .btn.pill"));
        pillLinks.forEach((pill, idx) => {
          const pr = pill.getBoundingClientRect();
          if (pr.height < 35.5) {
            issues.push(`Pill link ${idx + 1} height ${pr.height.toFixed(1)}px < 36px (2.25rem) at ${vpWidth}px`);
          }
        });

        // --- E. CERTIFICATION TICKET PUNCH MARGINS (>= 8px from all borders) ---
        const tickets = Array.from(document.querySelectorAll(".ticket"));
        const ticketPunchData = [];
        tickets.forEach((t, tIdx) => {
          const tr = t.getBoundingClientRect();
          const punches = Array.from(t.querySelectorAll(".punch"));
          if (punches.length !== 2) {
            issues.push(`Ticket ${tIdx + 1} has ${punches.length} punches (expected 2) at ${vpWidth}px`);
          }
          punches.forEach((p, pIdx) => {
            const pr = p.getBoundingClientRect();
            const mL = pr.left - tr.left;
            const mR = tr.right - pr.right;
            const mT = pr.top - tr.top;
            const mB = tr.bottom - pr.bottom;
            const minM = Math.min(mL, mR, mT, mB);
            ticketPunchData.push({ tIdx, pIdx, minM, mL, mR, mT, mB, w: pr.width, h: pr.height });

            if (minM < 7.5) {
              issues.push(`Ticket ${tIdx + 1} punch ${pIdx + 1} margin ${minM.toFixed(1)}px < 8px at ${vpWidth}px (L:${mL.toFixed(1)}, R:${mR.toFixed(1)}, T:${mT.toFixed(1)}, B:${mB.toFixed(1)})`);
            }
            if (Math.abs(pr.width - 12) > 1.5 || Math.abs(pr.height - 12) > 1.5) {
              issues.push(`Ticket ${tIdx + 1} punch ${pIdx + 1} dimension ${pr.width.toFixed(1)}x${pr.height.toFixed(1)}px != 12x12 at ${vpWidth}px`);
            }
          });
        });

        // --- F. SKILLS LOGOS (centered within 1px, 24px solid ink) & CHIP HEIGHTS ---
        const skillTiles = Array.from(document.querySelectorAll(".skill-tile"));
        let logoTileCount = skillTiles.length;
        skillTiles.forEach((tile) => {
          const svg = tile.querySelector("svg");
          if (svg) {
            const tr = tile.getBoundingClientRect();
            const sr = svg.getBoundingClientRect();
            const tileCenterX = tr.left + tr.width / 2;
            const svgCenterX = sr.left + sr.width / 2;
            const diffX = Math.abs(tileCenterX - svgCenterX);
            if (diffX > 1.0) {
              issues.push(`Skill tile "${tile.innerText.trim()}" logo center diff ${diffX.toFixed(2)}px > 1px at ${vpWidth}px`);
            }
          }
        });

        const skillGroups = Array.from(document.querySelectorAll("[data-skill-group]"));
        skillGroups.forEach((group) => {
          const chips = Array.from(group.querySelectorAll(".skill-chip"));
          if (chips.length > 1) {
            const heights = chips.map((c) => c.getBoundingClientRect().height);
            const diffH = Math.max(...heights) - Math.min(...heights);
            if (diffH > 1.5) {
              issues.push(`Skill group "${group.getAttribute("data-skill-group")}" chip height diff ${diffH.toFixed(2)}px > 1.5px at ${vpWidth}px`);
            }
          }
          chips.forEach((c) => {
            const cs = getComputedStyle(c);
            if (cs.boxShadow !== "none" && cs.boxShadow !== "") {
              issues.push(`Skill chip in "${group.getAttribute("data-skill-group")}" has resting box-shadow "${cs.boxShadow}" at ${vpWidth}px`);
            }
          });
        });

        // --- G. SECTION CORNER SVGS (hidden < 480px, visible >= 480px, no overflow, no text overlap) ---
        const sectionIds = ["work", "experience", "education", "certifications", "skills", "connect"];
        const cornerSvgData = [];
        sectionIds.forEach((id) => {
          const sec = document.getElementById(id);
          const svg = sec ? sec.querySelector(".corner-decor, [data-corner]") : null;
          if (sec && svg) {
            const style = getComputedStyle(svg);
            const isVis = style.display !== "none" && style.visibility !== "hidden";
            cornerSvgData.push({ id, isVis });

            if (vpWidth < 480 && isVis) {
              issues.push(`Section #${id} corner SVG visible at ${vpWidth}px (< 480px)`);
            } else if (vpWidth >= 480 && !isVis) {
              issues.push(`Section #${id} corner SVG hidden at ${vpWidth}px (>= 480px)`);
            }

            if (isVis) {
              const svgR = svg.getBoundingClientRect();
              if (svgR.right > window.innerWidth + 1) {
                issues.push(`Section #${id} corner SVG overflows right edge (${svgR.right.toFixed(1)} > ${window.innerWidth}) at ${vpWidth}px`);
              }

              // Text overlap test
              const walker = document.createTreeWalker(sec, NodeFilter.SHOW_TEXT);
              let node;
              while ((node = walker.nextNode())) {
                const text = node.nodeValue.trim();
                if (!text) continue;
                const range = document.createRange();
                range.selectNodeContents(node);
                const tr = range.getBoundingClientRect();
                if (tr.width === 0 || tr.height === 0) continue;

                const overlap = !(
                  svgR.right <= tr.left ||
                  svgR.left >= tr.right ||
                  svgR.bottom <= tr.top ||
                  svgR.top >= tr.bottom
                );
                if (overlap) {
                  issues.push(`Section #${id} corner SVG overlaps text "${text.slice(0, 20)}" at ${vpWidth}px`);
                }
              }
            }
          }
        });

        return {
          btnH,
          emailBreakInfo,
          envelopeVisible,
          workRowData,
          ticketPunchData,
          logoTileCount,
          cornerSvgData,
          issues,
        };
      }, width);

      report.contactButtonHeights.push({ width, height: vpData.btnH });
      report.emailBreaks.push({ width, ...vpData.emailBreakInfo });
      report.envelopeVisibility.push({ width, visible: vpData.envelopeVisible });
      if (vpData.workRowData) report.workRow1.push({ width, ...vpData.workRowData });
      report.ticketPunches.push({ width, count: vpData.ticketPunchData.length, minMargin: Math.min(...vpData.ticketPunchData.map((p) => p.minM)) });
      report.cornerSvgs.push({ width, data: vpData.cornerSvgData });

      if (vpData.issues.length > 0) {
        console.log(`  [FAIL ${width}px] ${vpData.issues.length} issue(s):`);
        vpData.issues.forEach((iss) => console.log(`     - ${iss}`));
        report.failures.push(...vpData.issues.map((i) => `[${width}px] ${i}`));
      } else {
        console.log(`  [PASS ${width}px] btnH=${vpData.btnH ? vpData.btnH.toFixed(1) : "N/A"}px, envelope=${vpData.envelopeVisible ? "vis" : "hide"}, punchMinM=${Math.min(...vpData.ticketPunchData.map((p) => p.minM)).toFixed(1)}px`);
      }
    }

    // =========================================================================
    // 3. CONNECT SECTION: MEDIUM MARK & ROW ARROW HOVER
    // =========================================================================
    console.log("\n[3] Testing Connect Section (Medium Mark & Arrow Hover)...");
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(baseUrl, { waitUntil: "networkidle" });

    const mediumData = await page.evaluate(() => {
      const row = document.querySelector('.connect-row[data-row="medium"]');
      const tile = row?.querySelector(".brand-tile, .mark-tile");
      const svg = tile?.querySelector("svg");
      const tileR = tile?.getBoundingClientRect();
      const svgR = svg?.getBoundingClientRect();
      const vb = svg?.getAttribute("viewBox");
      const ellipses = svg ? svg.querySelectorAll("ellipse, circle, path").length : 0;
      return {
        tileW: tileR?.width,
        tileH: tileR?.height,
        svgW: svgR?.width,
        svgH: svgR?.height,
        viewBox: vb,
        ellipses,
      };
    });
    console.log("  Medium mark:", mediumData);

    if (Math.abs(mediumData.tileW - 48) > 2 || Math.abs(mediumData.tileH - 48) > 2) {
      report.failures.push(`Medium tile is ${mediumData.tileW}x${mediumData.tileH}px (expected 48x48)`);
    }
    if (Math.abs(mediumData.svgW - 24) > 2 || Math.abs(mediumData.svgH - 24) > 2) {
      report.failures.push(`Medium SVG is ${mediumData.svgW}x${mediumData.svgH}px (expected 24x24)`);
    }
    if (!mediumData.viewBox || !mediumData.viewBox.includes("24 24")) {
      report.failures.push(`Medium viewBox "${mediumData.viewBox}" does not match "0 0 24 24"`);
    }

    // Arrow hover
    const mediumRow = page.locator('.connect-row[data-row="medium"]');
    await mediumRow.scrollIntoViewIfNeeded();
    await page.waitForTimeout(150);

    const arrow = mediumRow.locator(".arrow svg, svg.arrow");
    const initialPos = await arrow.evaluate((el) => {
      const r = el.getBoundingClientRect();
      const style = getComputedStyle(el);
      return { x: r.left, y: r.top, w: r.width, h: r.height, transform: style.transform };
    });

    await mediumRow.hover();
    await page.waitForTimeout(250);

    const hoveredPos = await arrow.evaluate((el) => {
      const r = el.getBoundingClientRect();
      const style = getComputedStyle(el);
      return { x: r.left, y: r.top, transform: style.transform };
    });

    const dx = hoveredPos.x - initialPos.x;
    const dy = hoveredPos.y - initialPos.y;
    console.log(`  Arrow hover translation: dx=${dx.toFixed(1)}px (expected +4px), dy=${dy.toFixed(1)}px (expected -4px), transform=${hoveredPos.transform}`);

    const hasCorrectTransform = hoveredPos.transform.includes("4, -4") || (Math.abs(dx - 4) <= 1.5 && Math.abs(dy - (-4)) <= 1.5);
    if (!hasCorrectTransform) {
      report.failures.push(`Arrow hover delta (dx=${dx.toFixed(1)}, dy=${dy.toFixed(1)}, transform=${hoveredPos.transform}) does not match (+4px, -4px)`);
    }

    report.connectMediumAndArrow = {
      medium: mediumData,
      arrowInitial: initialPos,
      hoverDelta: { dx, dy },
    };

    console.log("\n==========================================");
    console.log(`VERIFICATION SUMMARY: ${report.failures.length} total failure(s)`);
    if (report.failures.length > 0) {
      console.log("Failures found:");
      report.failures.forEach((f, idx) => console.log(`${idx + 1}. ${f}`));
    } else {
      console.log("ALL EMPIRICAL CHECKS PASSED WITH ZERO FAILURES!");
    }
  } finally {
    await browser.close();
    close();
  }

  return report;
}

runEmpiricalStress()
  .then((report) => {
    if (report.failures.length > 0) {
      process.exit(1);
    } else {
      process.exit(0);
    }
  })
  .catch((err) => {
    console.error("Fatal error:", err);
    process.exit(1);
  });
