import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import next from "next";
import { chromium } from "playwright";
import {
  createTestServer,
  evaluateG1,
  evaluateG2,
  evaluateG3,
  evaluateG4,
  evaluateG5,
  evaluateG6,
  evaluateG7,
  evaluateG8,
  evaluateG9,
  evaluateG10,
  evaluateG11,
} from "./graphics-test.mjs";

const root = process.cwd();
const reportDir = path.join(root, "docs/evidence/graphics");
fs.mkdirSync(reportDir, { recursive: true });

const mutations = [];
let passedMutations = 0;

function recordMutation(id, description, caughtBy, caught, failingMessage) {
  mutations.push({ id, description, caughtBy, caught, failingMessage });
  console.log(`[${caught ? "CAUGHT" : "MISSED"}] ${id}: ${description} -> Caught by ${caughtBy}`);
  if (caught) passedMutations++;
}

async function runGM1(page) {
  // GM1: Shadow offset distortion (+20px displacement) -> caught by G1
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.evaluate(() => {
    const shadow = document.querySelector(".lift-s");
    if (shadow) {
      shadow.style.transform = "translate(28px, 28px)";
    }
  });
  const res = await evaluateG1(page);
  const caught = !res.passed && res.errors.some((e) => e.includes("Shadow translation mismatch"));
  recordMutation(
    "GM1",
    "Shadow offset distortion (injected +20px displacement)",
    "G1 (Hard-Shadow Layer Stacking Context & Offset Match)",
    caught,
    res.errors[0] || "None"
  );
}

async function runGM2(page) {
  // GM2: Card row height mismatch (+60px height injection) -> caught by G2
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.evaluate(() => {
    const card = document.querySelector(".bento .project, [data-skill-group]");
    if (card) {
      card.style.alignSelf = "start";
      card.style.height = "250px";
      card.style.maxHeight = "250px";
      card.style.minHeight = "0";
    }
  });
  const res = await evaluateG2(page, 1280);
  const caught = !res.passed && res.errors.some((e) => e.includes("mismatch"));
  recordMutation(
    "GM2",
    "Card row height mismatch (injected align-self start with fixed 250px height)",
    "G2 (Grid Row Height Matching & Ink Bleed)",
    caught,
    res.errors[0] || "None"
  );
}

async function runGM3(page) {
  // GM3: Injected opacity: 0 on card or broken img -> caught by G3
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.evaluate(() => {
    const card = document.querySelector(".project");
    if (card) {
      card.style.opacity = "0";
    }
  });
  const res = await evaluateG3(page);
  const caught = !res.passed && res.errors.some((e) => e.includes("opacity < 1"));
  recordMutation(
    "GM3",
    "Injected opacity: 0 on project card",
    "G3 (Content Completeness & Visibility)",
    caught,
    res.errors[0] || "None"
  );
}

async function runGM4(page) {
  // GM4: Removed 28px media frame bar or caption spacing < 20px -> caught by G4
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.evaluate(() => {
    const caption = document.querySelector(".project .caption");
    if (caption) {
      caption.style.marginTop = "6px";
    }
  });
  const res = await evaluateG4(page, 1280);
  const caught = !res.passed && res.errors.some((e) => e.includes("caption top spacing < 20px"));
  recordMutation(
    "GM4",
    "Reduced project caption top spacing to 6px (< 20px)",
    "G4 (Project Media Frames Standardization)",
    caught,
    res.errors[0] || "None"
  );
}

async function runGM5(page) {
  // GM5: Injected out-of-palette red (#c41212 or #ff0000) -> caught by G5
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.evaluate(() => {
    const el = document.querySelector(".hero-copy p, .caption, button, h1");
    if (el) {
      el.style.color = "#c41212";
      el.style.backgroundColor = "#ff0000";
    }
  });
  const res = await evaluateG5(page);
  const caught = !res.passed && res.errors.some((e) => e.includes("#c41212") || e.includes("#ff0000"));
  recordMutation(
    "GM5",
    "Injected out-of-palette warm red (#c41212 and #ff0000)",
    "G5 (Strict Palette Whitelist Compliance)",
    caught,
    res.errors[0] || "None"
  );
}

async function runGM6(page) {
  // GM6: Mutated project caption text node -> caught by G6
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.evaluate(() => {
    const cap = document.querySelector(".project .caption");
    if (cap) {
      cap.innerText = "Revolutionize your career with AI agents!";
    }
  });
  const res = await evaluateG6(page);
  const caught = !res.passed && (res.errors.some((e) => e.includes("Missing or mutated project caption")) || res.errors.some((e) => e.includes("revolutionize")));
  recordMutation(
    "GM6",
    "Mutated project caption text with prohibited buzzword",
    "G6 (Content Integrity & Captions Preservation)",
    caught,
    res.errors[0] || "None"
  );
}

async function runGM7(page) {
  // GM7: Injected 2px stray dot or unclipped skip link -> caught by G7
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.evaluate(() => {
    const dot = document.createElement("div");
    dot.id = "gm7-stray-dot";
    dot.style.position = "fixed";
    dot.style.left = "16px";
    dot.style.top = "16px";
    dot.style.width = "2px";
    dot.style.height = "2px";
    dot.style.background = "#2F4BFF";
    document.body.appendChild(dot);
  });
  const res = await evaluateG7(page);
  const caught = !res.passed && res.errors.some((e) => e.includes("sub-pixel element"));
  recordMutation(
    "GM7",
    "Injected stray 2px cobalt dot artifact at (16, 16)",
    "G7 (Sub-Pixel Artifacts & Skip Link Elimination)",
    caught,
    res.errors[0] || "None"
  );
}

async function runGM8(page) {
  // GM8: Decorative SVG missing data-decor or overlapping text -> caught by G8
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.evaluate(() => {
    const svg = document.querySelector("svg[data-decor]");
    if (svg) {
      svg.setAttribute("aria-hidden", "false");
    }
  });
  const res = await evaluateG8(page);
  const caught = !res.passed && res.errors.some((e) => e.includes('missing aria-hidden="true"'));
  recordMutation(
    "GM8",
    'Decorative SVG missing aria-hidden="true"',
    "G8 (Decorative SVG Constraints)",
    caught,
    res.errors[0] || "None"
  );
}

async function runGM9(page) {
  // GM9: Hero badge photo margin offset or hero font < 144px at 1440px -> caught by G9
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.evaluate(() => {
    const heroName = document.querySelector("[data-hero-name]");
    if (heroName) {
      heroName.style.fontSize = "80px";
    }
  });
  const res = await evaluateG9(page, 1440);
  const caught = !res.passed && res.errors.some((e) => e.includes("Hero name font size at 1440px"));
  recordMutation(
    "GM9",
    "Reduced computed hero name font size to 80px at 1440px (< 144px)",
    "G9 (Hero Badge Architecture & Behind-Badge Cluster)",
    caught,
    res.errors[0] || "None"
  );
}

async function runGM10(page) {
  // GM10: Medium brand mark clipped or Skill logo size = 16px -> caught by G10 / G13
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.evaluate(() => {
    const tile = document.querySelector(".skill-tile svg");
    if (tile) {
      tile.style.width = "16px";
      tile.style.height = "16px";
    }
  });
  const res = await evaluateG10(page);
  const caught = !res.passed && res.errors.some((e) => e.includes("Skill logo size expected 24px or 28px"));
  recordMutation(
    "GM10",
    "Shrunk skill logo SVG dimensions to 16x16px (violates 24/28px requirement)",
    "G10 (Skill Logos & Medium Mark Validation)",
    caught,
    res.errors[0] || "None"
  );
}

async function runGM11(page) {
  // GM11: Certification ticket punched hole moved outside bounds (< 8px margin) -> caught by G11
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.evaluate(() => {
    const ticket = document.querySelector(".ticket");
    if (ticket) {
      const existingHole = ticket.querySelector(".hole, .notch, [data-hole]");
      if (existingHole) {
        existingHole.style.left = "2px";
        existingHole.style.transform = "none";
      } else {
        const hole = document.createElement("div");
        hole.className = "hole";
        hole.style.position = "absolute";
        hole.style.left = "2px";
        hole.style.top = "2px";
        hole.style.width = "12px";
        hole.style.height = "12px";
        ticket.appendChild(hole);
      }
    }
  });
  const res = await evaluateG11(page);
  const caught = !res.passed && res.errors.some((e) => e.includes("margin < 8px"));
  recordMutation(
    "GM11",
    "Moved ticket punched hole to 2px margin from border (< 8px limit)",
    "G11 (Certification Ticket Punched Holes)",
    caught,
    res.errors[0] || "None"
  );
}

async function main() {
  console.log("=== Running Graphics Mutation Test Suite (GM1 - GM11) ===");

  const serverInfo = await createTestServer();
  const baseUrl = serverInfo.baseUrl;
  console.log(`Connected to test server at ${baseUrl}`);

  const browser = await chromium.launch({ headless: true });

  const runTest = async (testFn) => {
    const page = await browser.newPage();
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(baseUrl, { waitUntil: "networkidle" });
    await page.waitForTimeout(300);
    // Scroll through to trigger reveals
    const scrollHeight = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y <= scrollHeight; y += 400) {
      await page.evaluate((top) => window.scrollTo(0, top), y);
      await page.waitForTimeout(30);
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(100);

    await testFn(page);
    await page.close();
  };

  await runTest(runGM1);
  await runTest(runGM2);
  await runTest(runGM3);
  await runTest(runGM4);
  await runTest(runGM5);
  await runTest(runGM6);
  await runTest(runGM7);
  await runTest(runGM8);
  await runTest(runGM9);
  await runTest(runGM10);
  await runTest(runGM11);

  await browser.close();
  serverInfo.close();

  const mdReport = `# Graphics Mutation Test Report (GM1 – GM11)

**Date**: ${new Date().toISOString()}  
**Total Injected Faults**: ${mutations.length}  
**Total Mutations Caught**: ${passedMutations}  
**Mutation Catch Rate**: ${((passedMutations / mutations.length) * 100).toFixed(1)}%  

| Mutation ID | Injected Fault | Catching Evaluation Test | Status | Verbatim Caught Error Message |
|---|---|---|---|---|
${mutations
  .map(
    (m) =>
      `| **${m.id}** | ${m.description} | ${m.caughtBy} | **${m.caught ? "PASS (CAUGHT)" : "FAIL (MISSED)"}** | \`${m.failingMessage.replace(/\|/g, "\\|")}\` |`
  )
  .join("\n")}
`;

  fs.writeFileSync(path.join(reportDir, "mutation-report.md"), mdReport, "utf8");
  console.log(`\nGraphics mutation report written to docs/evidence/graphics/mutation-report.md`);

  if (passedMutations !== mutations.length) {
    console.error(`Graphics mutation testing failed: ${mutations.length - passedMutations} mutations uncaught`);
    process.exit(1);
  }
  console.log("All 11 graphics mutations successfully caught by verification suite!");
}

main().catch((err) => {
  console.error("Graphics mutation test fatal error:", err);
  process.exit(1);
});
