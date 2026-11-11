import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const BASE_URL = process.env.AUDIT_URL || process.env.GRAPHICS_TEST_URL || "http://localhost:3845";

async function runProbes() {
  console.log("=== CHALLENGER 2 EMPIRICAL ADVERSARIAL PROBES ===");
  console.log(`Connecting to server at: ${BASE_URL}\n`);

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    permissions: ["clipboard-read", "clipboard-write"],
  });
  const page = await context.newPage();

  const report = {
    copyButton: { tests: [], defects: [] },
    skillsOverflow: { tests: [], defects: [] },
    ticketPunchMargin: { tests: [], defects: [] },
    projectCaptions: { tests: [], defects: [] },
  };

  // =========================================================================
  // 1. CONTACT COPY BUTTON PROBE
  // =========================================================================
  console.log("--- 1. PROBING CONTACT COPY BUTTON (RAPID CLICKS & 1200MS RESET) ---");
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(BASE_URL, { waitUntil: "networkidle" });

  const copyBtn = page.locator("#contact button, .contact-action button");
  const copyBtnCount = await copyBtn.count();
  console.log(`Found ${copyBtnCount} copy button(s) in #contact`);

  if (copyBtnCount === 0) {
    report.copyButton.defects.push("Copy button not found in contact section");
  } else {
    const initialText = (await copyBtn.innerText()).trim();
    console.log(`Initial button label: "${initialText}"`);

    // Test 1A: Single click duration test
    console.log("Testing single click lifecycle:");
    await copyBtn.click();
    await page.waitForTimeout(50);
    const labelAt50 = (await copyBtn.innerText()).trim();
    console.log(`  At 50ms: "${labelAt50}" (expected "Copied")`);

    await page.waitForTimeout(200); // 250ms total
    const labelAt250 = (await copyBtn.innerText()).trim();
    console.log(`  At 250ms: "${labelAt250}" (expected "Copied" if 1200ms feedback)`);

    await page.waitForTimeout(200); // 450ms total
    const labelAt450 = (await copyBtn.innerText()).trim();
    console.log(`  At 450ms: "${labelAt450}" (expected "Copied" if 1200ms feedback)`);

    await page.waitForTimeout(800); // 1250ms total
    const labelAt1250 = (await copyBtn.innerText()).trim();
    console.log(`  At 1250ms: "${labelAt1250}" (expected "Copy" after 1200ms)`);

    report.copyButton.tests.push({
      test: "Single Click Timing",
      initial: initialText,
      at50ms: labelAt50,
      at250ms: labelAt250,
      at450ms: labelAt450,
      at1250ms: labelAt1250,
    });

    if (labelAt250 === "Copy" || labelAt450 === "Copy") {
      report.copyButton.defects.push(
        `Copy button reset prematurely (at 250ms: "${labelAt250}", at 450ms: "${labelAt450}") instead of maintaining 1200ms feedback required by D12 / G12`
      );
    }
    if (labelAt1250 !== "Copy") {
      report.copyButton.defects.push(
        `Copy button failed to reset to "Copy" at 1250ms (label is "${labelAt1250}")`
      );
    }

    // Wait until idle
    await page.waitForTimeout(500);

    // Test 1B: Rapid clicks test (5 rapid clicks at 60ms intervals)
    console.log("\nTesting rapid clicks (5 clicks, 60ms apart):");
    for (let c = 1; c <= 5; c++) {
      await copyBtn.click();
      await page.waitForTimeout(60);
      const textMid = (await copyBtn.innerText()).trim();
      console.log(`  Click ${c} (t=${c * 60}ms): label="${textMid}"`);
    }

    // At t = 300ms (end of 5 clicks), button should be "Copied"
    const textAfterRapid = (await copyBtn.innerText()).trim();
    console.log(`  Immediately after rapid clicks (t=300ms): "${textAfterRapid}"`);

    // Check at t = 300ms + 100ms = 400ms
    await page.waitForTimeout(100);
    const textAt400 = (await copyBtn.innerText()).trim();
    console.log(`  At t=400ms (100ms after last click): "${textAt400}"`);

    // Check at t = 2000ms: did it get stuck?
    await page.waitForTimeout(1600);
    const textAt2000 = (await copyBtn.innerText()).trim();
    console.log(`  At t=2000ms: "${textAt2000}" (should be reset to "Copy")`);

    const isStuck = textAt2000 === "Copied";
    console.log(`  Stuck in "Copied" state? ${isStuck ? "YES (DEFECT)" : "NO (OK)"}`);

    report.copyButton.tests.push({
      test: "Rapid Clicks",
      afterClicks: textAfterRapid,
      at400ms: textAt400,
      at2000ms: textAt2000,
      isStuck,
    });

    if (isStuck) {
      report.copyButton.defects.push("Copy button got permanently stuck in 'Copied' state after rapid clicks");
    }
  }

  // =========================================================================
  // 2. SKILLS CHIP ROW OVERFLOW ON NARROW VIEWPORTS
  // =========================================================================
  console.log("\n--- 2. PROBING SKILLS CHIP ROW OVERFLOW (280px & 320px) ---");
  for (const width of [280, 320]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(BASE_URL, { waitUntil: "networkidle" });
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight / 2));
    await page.waitForTimeout(200);

    const skillsOverflowData = await page.evaluate((vpWidth) => {
      const results = [];
      const rows = document.querySelectorAll(".skill-chip-row");
      const chips = document.querySelectorAll(".skill-chip");

      let maxRight = 0;
      let overflowingChips = [];

      chips.forEach((chip) => {
        const rect = chip.getBoundingClientRect();
        if (rect.right > maxRight) maxRight = rect.right;
        if (rect.right > vpWidth + 0.5) {
          overflowingChips.push({
            text: chip.innerText.trim(),
            right: rect.right,
            width: rect.width,
            vpWidth,
          });
        }
      });

      // Check wrapping: do chips have different offsetTop values in a multi-item row?
      const wrappingReport = [];
      rows.forEach((row, rIdx) => {
        const rowChips = Array.from(row.querySelectorAll(".skill-chip"));
        const tops = new Set(rowChips.map((c) => c.offsetTop));
        wrappingReport.push({
          row: rIdx,
          chipCount: rowChips.length,
          distinctTops: tops.size,
          wraps: tops.size > 1 || rowChips.length <= 1,
        });
      });

      const bodyScrollWidth = document.documentElement.scrollWidth;
      const docOverflow = bodyScrollWidth > vpWidth;

      return {
        vpWidth,
        totalChips: chips.length,
        totalRows: rows.length,
        maxRight,
        overflowingChips,
        wrappingReport,
        bodyScrollWidth,
        docOverflow,
      };
    }, width);

    console.log(`Viewport ${width}px:`);
    console.log(`  Total chips: ${skillsOverflowData.totalChips}, Rows: ${skillsOverflowData.totalRows}`);
    console.log(`  Max chip right edge: ${skillsOverflowData.maxRight.toFixed(1)}px (Viewport: ${width}px)`);
    console.log(`  Document scrollWidth: ${skillsOverflowData.bodyScrollWidth}px (Overflow: ${skillsOverflowData.docOverflow})`);
    console.log(`  Overflowing chips: ${skillsOverflowData.overflowingChips.length}`);

    report.skillsOverflow.tests.push(skillsOverflowData);

    if (skillsOverflowData.overflowingChips.length > 0) {
      report.skillsOverflow.defects.push(
        `At ${width}px: ${skillsOverflowData.overflowingChips.length} chip(s) overflow viewport right boundary!`
      );
    }
    if (skillsOverflowData.docOverflow) {
      report.skillsOverflow.defects.push(
        `At ${width}px: document.documentElement.scrollWidth (${skillsOverflowData.bodyScrollWidth}px) exceeds viewport width (${width}px)`
      );
    }
  }

  // =========================================================================
  // 3. TICKET PUNCH MARGIN ON EXTREME WIDTHS (280px & 2560px)
  // =========================================================================
  console.log("\n--- 3. PROBING TICKET PUNCH MARGIN ON EXTREME WIDTHS (280px & 2560px) ---");
  for (const width of [280, 320, 390, 768, 1440, 2560]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(BASE_URL, { waitUntil: "networkidle" });
    await page.evaluate(() => {
      const el = document.getElementById("certifications");
      if (el) el.scrollIntoView();
    });
    await page.waitForTimeout(200);

    const punchData = await page.evaluate((vpWidth) => {
      const tickets = document.querySelectorAll("#certifications .ticket");
      const results = [];

      tickets.forEach((ticket, tIdx) => {
        const ticketRect = ticket.getBoundingClientRect();
        const punches = ticket.querySelectorAll(".punch");

        punches.forEach((punch, pIdx) => {
          const punchRect = punch.getBoundingClientRect();

          const marginL = punchRect.left - ticketRect.left;
          const marginR = ticketRect.right - punchRect.right;
          const marginT = punchRect.top - ticketRect.top;
          const marginB = ticketRect.bottom - punchRect.bottom;

          const minMargin = Math.min(marginL, marginR, marginT, marginB);

          results.push({
            vpWidth,
            ticketIndex: tIdx,
            punchIndex: pIdx,
            className: punch.className,
            marginL: Math.round(marginL * 10) / 10,
            marginR: Math.round(marginR * 10) / 10,
            marginT: Math.round(marginT * 10) / 10,
            marginB: Math.round(marginB * 10) / 10,
            minMargin: Math.round(minMargin * 10) / 10,
            valid: minMargin >= 7.5, // 8px requirement with 0.5px sub-pixel tolerance
          });
        });
      });

      return results;
    }, width);

    const violations = punchData.filter((p) => !p.valid);
    console.log(`Viewport ${width}px: checked ${punchData.length} punch holes, violations (<8px): ${violations.length}`);
    if (punchData.length > 0) {
      const minObserved = Math.min(...punchData.map((p) => p.minMargin));
      console.log(`  Minimum punch margin observed: ${minObserved}px`);
    }

    report.ticketPunchMargin.tests.push({ width, punchData });

    if (violations.length > 0) {
      report.ticketPunchMargin.defects.push(
        `At ${width}px: ${violations.length} punch hole(s) have margin < 8px from ticket border (min observed: ${Math.min(...violations.map((v) => v.minMargin))}px)`
      );
    }
  }

  // =========================================================================
  // 4. PROJECT CAPTIONS INTEGRITY PROBE
  // =========================================================================
  console.log("\n--- 4. PROBING PROJECT CAPTIONS INTEGRITY ---");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(BASE_URL, { waitUntil: "networkidle" });

  const EXPECTED_CAPTIONS = [
    {
      name: "Career Copilot",
      caption: "Helps a fresher check a resume, practice an interview, and look for a job.",
    },
    {
      name: "Vision Guard AI",
      caption: "Find a saved moment in a video by describing it in everyday words.",
    },
    {
      name: "Prompt LAB",
      caption: "Turns a long request to an AI into a shorter one, so it costs less to run.",
    },
  ];

  const captionsCheck = await page.evaluate((expected) => {
    const results = [];
    const projects = document.querySelectorAll("#work .project");

    projects.forEach((proj, idx) => {
      const heading = proj.querySelector("h3, .card-name, .project-name");
      const projName = heading ? heading.innerText.trim() : `Project ${idx + 1}`;
      const captionEl = proj.querySelector(".caption, [data-caption]");
      const captionText = captionEl ? captionEl.innerText.trim() : null;

      // Check computed styles for text clipping / truncation
      let styleReport = null;
      if (captionEl) {
        const cs = window.getComputedStyle(captionEl);
        styleReport = {
          textOverflow: cs.textOverflow,
          overflow: cs.overflow,
          webkitLineClamp: cs.webkitLineClamp,
          maxHeight: cs.maxHeight,
          height: cs.height,
        };
      }

      const match = expected.find((e) => e.name.toLowerCase() === projName.toLowerCase());
      const isExactMatch = match ? match.caption === captionText : false;

      results.push({
        projName,
        expectedCaption: match ? match.caption : "UNKNOWN",
        actualCaption: captionText,
        isExactMatch,
        styleReport,
      });
    });

    return results;
  }, EXPECTED_CAPTIONS);

  console.log(`Checked ${captionsCheck.length} projects for caption preservation:`);
  captionsCheck.forEach((c) => {
    console.log(`  [${c.isExactMatch ? "MATCH" : "MISMATCH"}] ${c.projName}:`);
    console.log(`    Expected: "${c.expectedCaption}"`);
    console.log(`    Actual:   "${c.actualCaption}"`);
    if (!c.isExactMatch) {
      report.projectCaptions.defects.push(
        `Caption mismatch for "${c.projName}": Expected "${c.expectedCaption}", found "${c.actualCaption}"`
      );
    }
  });

  report.projectCaptions.tests.push(captionsCheck);

  await browser.close();

  console.log("\n=== SUMMARY OF EMPIRICAL ADVERSARIAL FINDINGS ===");
  console.log("1. Contact Copy Button defects:", report.copyButton.defects);
  console.log("2. Skills Overflow defects:", report.skillsOverflow.defects);
  console.log("3. Ticket Punch Margin defects:", report.ticketPunchMargin.defects);
  console.log("4. Project Captions defects:", report.projectCaptions.defects);

  fs.writeFileSync("challenger2-probe-results.json", JSON.stringify(report, null, 2), "utf8");
  console.log("\nResults written to challenger2-probe-results.json");
}

runProbes().catch((err) => {
  console.error("Adversarial probe error:", err);
  process.exit(1);
});
