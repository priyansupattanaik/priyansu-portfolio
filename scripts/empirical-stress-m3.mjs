import { chromium } from "playwright";

const BASE_URL = process.env.GRAPHICS_TEST_URL || "http://localhost:3845";
const VIEWPORTS = [280, 320, 360, 375, 390, 480, 600, 768, 900, 1024, 1180, 1280, 1366, 1440, 1536, 1680, 1920, 2560];

async function runEmpiricalStressTests() {
  console.log("=== EMPIRICAL CHALLENGER STRESS SUITE ===");
  console.log(`Connecting to: ${BASE_URL}`);

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    permissions: ["clipboard-read", "clipboard-write"],
  });
  const page = await context.newPage();

  const findings = [];

  // =========================================================================
  // TEST 1: CONTACT SECTION (G12) - Copy Button Feedback Lifecycle
  // =========================================================================
  console.log("\n--- Stress Testing Contact (G12) Copy Button Lifecycle ---");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(BASE_URL, { waitUntil: "networkidle" });

  const copyBtn = page.locator(".copy-btn, [data-copy-btn], .contact-action button");
  const copyBtnExists = (await copyBtn.count()) > 0;
  if (!copyBtnExists) {
    findings.push({ category: "G12 Contact", error: "Copy button not found" });
  } else {
    const copyHeight = await copyBtn.evaluate((el) => el.getBoundingClientRect().height);
    console.log(`Copy button computed height: ${copyHeight.toFixed(1)}px (required >= 44px)`);
    if (copyHeight < 43.5) {
      findings.push({ category: "G12 Contact", error: `Copy button height ${copyHeight.toFixed(1)}px is below 44px` });
    }

    // Test lifecycle timing
    const textInitial = (await copyBtn.innerText()).trim();
    console.log(`Initial Copy button text: "${textInitial}"`);

    await copyBtn.click();
    await page.waitForTimeout(50);
    const textAfterClick = (await copyBtn.innerText()).trim();
    console.log(`Copy button text after 50ms: "${textAfterClick}"`);

    // Check after 300ms
    await page.waitForTimeout(300);
    const textAt350ms = (await copyBtn.innerText()).trim();
    console.log(`Copy button text after 350ms: "${textAt350ms}"`);

    // Check after another 900ms (1250ms total)
    await page.waitForTimeout(900);
    const textAt1250ms = (await copyBtn.innerText()).trim();
    console.log(`Copy button text after 1250ms: "${textAt1250ms}"`);

    if (textAfterClick !== "Copied") {
      findings.push({
        category: "G12 Contact",
        error: `Copy button did not show "Copied" feedback immediately after click (showed "${textAfterClick}")`,
      });
    }

    if (textAt350ms === "Copy" && textAfterClick === "Copied") {
      findings.push({
        category: "G12 Contact",
        error: `Copy button reset prematurely at ~240ms-350ms instead of maintaining feedback for 1200ms! (At 350ms it was already "${textAt350ms}")`,
      });
    }

    if (textAt1250ms !== "Copy") {
      findings.push({
        category: "G12 Contact",
        error: `Copy button failed to reset to "Copy" after 1200ms (at 1250ms text is "${textAt1250ms}")`,
      });
    }
  }

  // =========================================================================
  // TEST 2: CONNECT SECTION (G13) - Hover Translation & Arrow Dimensions
  // =========================================================================
  console.log("\n--- Stress Testing Connect (G13) Hover Arrow Translation ---");
  const connectRows = page.locator(".connect-row");
  const rowCount = await connectRows.count();
  console.log(`Found ${rowCount} connect rows`);

  for (let i = 0; i < rowCount; i++) {
    const row = connectRows.nth(i);
    const arrow = row.locator(".arrow svg, svg.arrow");
    if ((await arrow.count()) === 0) continue;

    const rowName = await row.getAttribute("data-row");

    // Get rest transform / position
    const initialPos = await arrow.evaluate((el) => {
      const r = el.getBoundingClientRect();
      const style = getComputedStyle(el);
      return { x: r.left, y: r.top, w: r.width, h: r.height, transform: style.transform };
    });

    if (Math.abs(initialPos.w - 16) > 2 || Math.abs(initialPos.h - 16) > 2) {
      findings.push({
        category: "G13 Connect",
        error: `Arrow SVG in row "${rowName}" has dimensions ${initialPos.w.toFixed(1)}x${initialPos.h.toFixed(1)}px (expected 16x16px)`,
      });
    }

    // Hover row
    await row.hover();
    await page.waitForTimeout(200); // allow transition to complete

    const hoveredPos = await arrow.evaluate((el) => {
      const r = el.getBoundingClientRect();
      const style = getComputedStyle(el);
      return { x: r.left, y: r.top, transform: style.transform };
    });

    const dx = hoveredPos.x - initialPos.x;
    const dy = hoveredPos.y - initialPos.y;
    console.log(`Row "${rowName}" arrow hover delta: dx = ${dx.toFixed(1)}px (expected +4px), dy = ${dy.toFixed(1)}px (expected -4px), transform = ${hoveredPos.transform}`);

    if (Math.abs(dx - 4) > 1.5 || Math.abs(dy - (-4)) > 1.5) {
      findings.push({
        category: "G13 Connect",
        error: `Arrow hover translation mismatch on "${rowName}": expected (+4px, -4px), got (dx=${dx.toFixed(1)}px, dy=${dy.toFixed(1)}px)`,
      });
    }

    // Move mouse away
    await page.mouse.move(0, 0);
    await page.waitForTimeout(100);
  }

  // =========================================================================
  // TEST 3: MULTI-VIEWPORT VERIFICATION (ALL 18 VIEWPORTS)
  // =========================================================================
  console.log("\n--- Stress Testing All 18 Viewports ---");

  for (const width of VIEWPORTS) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(BASE_URL, { waitUntil: "networkidle" });

    // Scroll through the entire page to trigger motion reveals
    const scrollHeight = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y <= scrollHeight; y += 400) {
      await page.evaluate((top) => window.scrollTo(0, top), y);
      await page.waitForTimeout(30);
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(150);

    const vpResults = await page.evaluate((vpWidth) => {
      const errs = [];

      // -------------------------------------------------------------
      // WORK SECTION (G4)
      // -------------------------------------------------------------
      const mediaFrames = Array.from(document.querySelectorAll(".cover-frame"));
      if (mediaFrames.length >= 2) {
        // Browser bar check
        for (const frame of mediaFrames) {
          const bar = frame.querySelector(".browser-bar");
          if (!bar) {
            errs.push("Media frame missing .browser-bar");
          } else {
            const barH = bar.getBoundingClientRect().height;
            if (Math.abs(barH - 28) > 2) {
              errs.push(`Browser bar height is ${barH.toFixed(1)}px (expected 28px +/- 2px)`);
            }
            const dots = bar.querySelectorAll(".browser-dot");
            if (dots.length !== 3) {
              errs.push(`Browser bar has ${dots.length} dots (expected 3)`);
            } else {
              dots.forEach((dot) => {
                const dotR = dot.getBoundingClientRect();
                if (Math.abs(dotR.width - 8) > 1.5 || Math.abs(dotR.height - 8) > 1.5) {
                  errs.push(`Browser dot dimension is ${dotR.width.toFixed(1)}x${dotR.height.toFixed(1)}px (expected 8x8px)`);
                }
              });
            }
          }
        }

        // Matching height at >= 1024px
        if (vpWidth >= 1024) {
          const f1 = mediaFrames[0].getBoundingClientRect();
          const f2 = mediaFrames[1].getBoundingClientRect();
          const diff = Math.abs(f1.height - f2.height);
          if (diff > 2) {
            errs.push(`Work row 1 media frames height mismatch at ${vpWidth}px: F1=${f1.height.toFixed(1)}px, F2=${f2.height.toFixed(1)}px (diff=${diff.toFixed(1)}px > 2px)`);
          }
        }
      }

      // Caption spacing >= 20px
      const captions = Array.from(document.querySelectorAll(".project .caption"));
      for (const cap of captions) {
        const prev = cap.previousElementSibling;
        if (prev) {
          const capR = cap.getBoundingClientRect();
          const prevR = prev.getBoundingClientRect();
          const spacing = capR.top - prevR.bottom;
          if (spacing < 19) {
            errs.push(`Project caption top spacing is ${spacing.toFixed(1)}px < 20px`);
          }
        }
      }

      // Pill links min-height >= 2.25rem (36px)
      const pillLinks = Array.from(document.querySelectorAll(".project .pill, .project .btn.pill"));
      for (const pill of pillLinks) {
        const r = pill.getBoundingClientRect();
        if (r.height < 35.5) {
          errs.push(`Pill link height is ${r.height.toFixed(1)}px < 36px (2.25rem)`);
        }
      }

      // Career copilot white bar check
      const copilotImg = document.querySelector(".cover-shot .cover-image");
      if (copilotImg) {
        const imgR = copilotImg.getBoundingClientRect();
        const viewportEl = copilotImg.closest(".cover-viewport");
        if (viewportEl) {
          const vpR = viewportEl.getBoundingClientRect();
          if (Math.abs(imgR.width - vpR.width) > 1.5 || Math.abs(imgR.height - vpR.height) > 1.5) {
            errs.push(`Career copilot image does not fill viewport: img(${imgR.width.toFixed(1)}x${imgR.height.toFixed(1)}) vs vp(${vpR.width.toFixed(1)}x${vpR.height.toFixed(1)})`);
          }
        }
      }

      // -------------------------------------------------------------
      // CERTIFICATIONS SECTION (G11)
      // -------------------------------------------------------------
      const tickets = Array.from(document.querySelectorAll(".ticket"));
      for (let tIdx = 0; tIdx < tickets.length; tIdx++) {
        const ticket = tickets[tIdx];
        const tRect = ticket.getBoundingClientRect();
        const stub = ticket.querySelector(".ticket-stub");
        const stubRect = stub?.getBoundingClientRect();

        const punches = Array.from(ticket.querySelectorAll(".punch"));
        if (punches.length !== 2) {
          errs.push(`Ticket ${tIdx + 1} has ${punches.length} punches (expected 2)`);
        }

        for (const punch of punches) {
          const pRect = punch.getBoundingClientRect();

          // 12px circular punch check
          if (Math.abs(pRect.width - 12) > 1.5 || Math.abs(pRect.height - 12) > 1.5) {
            errs.push(`Ticket punch size mismatch: ${pRect.width.toFixed(1)}x${pRect.height.toFixed(1)}px (expected 12x12px)`);
          }

          // Inside card bounds check
          if (pRect.left < tRect.left || pRect.right > tRect.right || pRect.top < tRect.top || pRect.bottom > tRect.bottom) {
            errs.push(`Ticket punch outside card bounds at ${vpWidth}px`);
          }

          // >= 8px margin from all borders
          const mL = pRect.left - tRect.left;
          const mR = tRect.right - pRect.right;
          const mT = pRect.top - tRect.top;
          const mB = tRect.bottom - pRect.bottom;
          if (mL < 7.5 || mR < 7.5 || mT < 7.5 || mB < 7.5) {
            errs.push(`Ticket punch margin < 8px from card border: (L:${mL.toFixed(1)}, R:${mR.toFixed(1)}, T:${mT.toFixed(1)}, B:${mB.toFixed(1)})`);
          }

          // Perforation line alignment check
          if (stub && stubRect) {
            const stubStyle = getComputedStyle(stub);
            const isVerticalDash = stubStyle.borderLeftStyle === "dashed" && stubStyle.borderLeftWidth !== "0px";
            const isHorizontalDash = stubStyle.borderTopStyle === "dashed" && stubStyle.borderTopWidth !== "0px";

            const punchCenterX = pRect.left + pRect.width / 2;
            const punchCenterY = pRect.top + pRect.height / 2;

            if (isVerticalDash) {
              const dashX = stubRect.left;
              if (Math.abs(punchCenterX - dashX) > 2) {
                errs.push(`Punch hole X (${punchCenterX.toFixed(1)}px) does not align with vertical dashed line (${dashX.toFixed(1)}px) at ${vpWidth}px`);
              }
            } else if (isHorizontalDash) {
              const dashY = stubRect.top;
              if (Math.abs(punchCenterY - dashY) > 2) {
                errs.push(`Punch hole Y (${punchCenterY.toFixed(1)}px) does not align with horizontal dashed line (${dashY.toFixed(1)}px) at ${vpWidth}px`);
              }
            } else {
              errs.push(`Ticket stub has no detected dashed perforation line at ${vpWidth}px`);
            }
          }
        }
      }

      // -------------------------------------------------------------
      // SKILLS SECTION (G10)
      // -------------------------------------------------------------
      const skillTiles = Array.from(document.querySelectorAll(".skill-tile"));
      for (const tile of skillTiles) {
        const svg = tile.querySelector("svg");
        if (svg) {
          const tileRect = tile.getBoundingClientRect();
          const svgRect = svg.getBoundingClientRect();

          // Logo dimensions
          if (Math.abs(svgRect.width - 24) > 2 || Math.abs(svgRect.height - 24) > 2) {
            errs.push(`Skill logo size mismatch: ${svgRect.width.toFixed(1)}x${svgRect.height.toFixed(1)}px (expected 24x24px)`);
          }

          // Centered horizontally within 1px
          const tileCenterX = tileRect.left + tileRect.width / 2;
          const svgCenterX = svgRect.left + svgRect.width / 2;
          if (Math.abs(tileCenterX - svgCenterX) > 1) {
            errs.push(`Skill logo not horizontally centered within 1px: tileCenterX=${tileCenterX.toFixed(1)}, svgCenterX=${svgCenterX.toFixed(1)}, diff=${Math.abs(tileCenterX - svgCenterX).toFixed(2)}px`);
          }

          // Solid ink check
          const path = svg.querySelector("path");
          if (path) {
            const fill = getComputedStyle(path).fill;
            if (fill !== "rgb(11, 13, 18)" && fill !== "#0b0d12") {
              errs.push(`Skill logo path fill is "${fill}", expected solid ink rgb(11, 13, 18)`);
            }
          }
        }
      }

      // Chip heights uniform per card & no resting shadows
      const skillGroups = Array.from(document.querySelectorAll("[data-skill-group]"));
      for (const group of skillGroups) {
        const chips = Array.from(group.querySelectorAll(".skill-chip"));
        if (chips.length > 1) {
          const chipHeights = chips.map((c) => c.getBoundingClientRect().height);
          const maxH = Math.max(...chipHeights);
          const minH = Math.min(...chipHeights);
          if (maxH - minH > 1) {
            errs.push(`Skill chip heights non-uniform in group "${group.getAttribute("data-skill-group")}": max=${maxH.toFixed(1)}px, min=${minH.toFixed(1)}px (diff > 1px)`);
          }
        }

        for (const chip of chips) {
          const cStyle = getComputedStyle(chip);
          if (cStyle.boxShadow !== "none" && cStyle.boxShadow !== "") {
            errs.push(`Skill chip has disallowed resting boxShadow: "${cStyle.boxShadow}"`);
          }
          if (chip.querySelector(".lift-s, [data-shadow]")) {
            errs.push(`Skill chip contains disallowed resting shadow child element`);
          }
        }
      }

      // -------------------------------------------------------------
      // CONTACT SECTION (G12)
      // -------------------------------------------------------------
      if (vpWidth === 320 || vpWidth === 390) {
        const mailLink = document.querySelector(".mail-link");
        if (mailLink) {
          const rects = mailLink.getClientRects();
          if (rects.length > 1) {
            // Line break occurred. Check that break happens before @
            const html = mailLink.innerHTML;
            if (!html.includes("<wbr") && !html.includes("&shy;")) {
              errs.push(`Email broke onto multiple lines without soft break before @`);
            }
          }
        }
      }

      const envelope = document.querySelector(".contact-envelope");
      if (envelope) {
        const envStyle = getComputedStyle(envelope);
        const isVisible = envStyle.display !== "none" && envStyle.visibility !== "hidden";
        if (vpWidth < 1024 && isVisible) {
          errs.push(`Envelope SVG is visible at ${vpWidth}px < 1024px`);
        } else if (vpWidth >= 1024 && !isVisible) {
          errs.push(`Envelope SVG is hidden at ${vpWidth}px >= 1024px`);
        }
      }

      // -------------------------------------------------------------
      // SECTION CORNER SVGS (G8)
      // -------------------------------------------------------------
      const sectionIds = ["work", "experience", "education", "certifications", "skills", "connect"];
      for (const id of sectionIds) {
        const sec = document.getElementById(id);
        if (!sec) {
          errs.push(`Section #${id} missing`);
          continue;
        }

        const cornerSvg = sec.querySelector(".corner-decor, [data-corner]");
        if (!cornerSvg) {
          errs.push(`Section #${id} missing corner decorative SVG`);
          continue;
        }

        // Accessibility & interaction attributes
        if (cornerSvg.getAttribute("data-decor") === null) {
          errs.push(`Section #${id} corner SVG missing data-decor`);
        }
        if (cornerSvg.getAttribute("aria-hidden") !== "true") {
          errs.push(`Section #${id} corner SVG missing aria-hidden="true"`);
        }
        if (getComputedStyle(cornerSvg).pointerEvents !== "none") {
          errs.push(`Section #${id} corner SVG pointer-events is not none`);
        }

        const svgStyle = getComputedStyle(cornerSvg);
        const isVisible = svgStyle.display !== "none" && svgStyle.visibility !== "hidden";

        if (vpWidth < 480 && isVisible) {
          errs.push(`Section #${id} corner SVG is visible at ${vpWidth}px < 480px`);
        } else if (vpWidth >= 480 && !isVisible) {
          errs.push(`Section #${id} corner SVG is hidden at ${vpWidth}px >= 480px`);
        }

        if (isVisible) {
          const svgBox = cornerSvg.getBoundingClientRect();
          // Horizontal overflow check
          if (svgBox.right > window.innerWidth + 1) {
            errs.push(`Section #${id} corner SVG overflows right viewport edge (${svgBox.right.toFixed(1)} > ${window.innerWidth})`);
          }

          // Text overlap check
          const textElements = Array.from(sec.querySelectorAll("h1, h2, h3, h4, p, span.bar-dates, span.numeral, .tab"));
          for (const txt of textElements) {
            const txtBox = txt.getBoundingClientRect();
            if (txtBox.width === 0 || txtBox.height === 0) continue;
            // Overlap condition
            const overlap = !(
              svgBox.right <= txtBox.left ||
              svgBox.left >= txtBox.right ||
              svgBox.bottom <= txtBox.top ||
              svgBox.top >= txtBox.bottom
            );
            if (overlap) {
              errs.push(`Section #${id} corner SVG overlaps text <${txt.tagName.toLowerCase()} class="${txt.className}"> at ${vpWidth}px`);
            }
          }
        }
      }

      return errs;
    }, width);

    if (vpResults.length > 0) {
      console.log(`[FAIL] Viewport ${width}px:`);
      for (const err of vpResults) {
        console.log(`   - ${err}`);
        findings.push({ category: `Viewport ${width}px`, error: err });
      }
    } else {
      console.log(`[PASS] Viewport ${width}px - all checks passed clean.`);
    }
  }

  await browser.close();

  console.log("\n==========================================");
  console.log(`STRESS SUITE COMPLETE. Total Findings: ${findings.length}`);
  if (findings.length > 0) {
    console.log("Findings summary:");
    findings.forEach((f, idx) => console.log(`${idx + 1}. [${f.category}] ${f.error}`));
  } else {
    console.log("All empirical stress tests passed with ZERO defects!");
  }
}

runEmpiricalStressTests().catch((err) => {
  console.error("Stress test failed with fatal error:", err);
  process.exit(1);
});
