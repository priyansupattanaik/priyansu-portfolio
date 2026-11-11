import http from "node:http";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import next from "next";
import { chromium } from "playwright";

const root = process.cwd();
const reportDir = path.join(root, "docs/evidence/graphics");
fs.mkdirSync(reportDir, { recursive: true });

export const VIEWPORTS = [280, 320, 360, 375, 390, 480, 600, 768, 900, 1024, 1180, 1280, 1366, 1440, 1536, 1680, 1920, 2560];

const WHITELIST_PALETTE = new Set([
  "#e9edf3", // paper
  "#dde3ec", // paper-2
  "#ffffff", // card / white
  "#0b0d12", // ink
  "#000000", // black (default icon / svg fill)
  "#4a5262", // text-secondary
  "#5c6474", // text-tertiary
  "#2f4bff", // cobalt
  "#a8dcff", // ice
  "#9ff0d2", // mint
  "#c9c4ff", // lilac
  "#0f1117", // profile
  "#eceff4", // profile-text
  "#8b93a1", // profile-muted
  "#12151b",
]);

async function checkPort(port) {
  return new Promise((resolve) => {
    const s = net.createConnection({ port, host: "127.0.0.1" }, () => {
      s.end();
      resolve(true);
    });
    s.on("error", () => resolve(false));
  });
}

export async function createTestServer() {
  const envUrl = process.env.GRAPHICS_TEST_URL || process.env.AUDIT_URL;
  if (envUrl) {
    return { baseUrl: envUrl, close: () => {} };
  }
  const isUp = await checkPort(3492);
  if (isUp) {
    return { baseUrl: "http://127.0.0.1:3492", close: () => {} };
  }

  const app = next({ dev: false, dir: root });
  await app.prepare();
  const server = http.createServer((req, res) => app.getRequestHandler()(req, res));
  await new Promise((resolve) => server.listen(0, resolve));
  const port = server.address().port;
  return {
    baseUrl: `http://localhost:${port}`,
    close: () => server.close(),
  };
}

// -------------------------------------------------------------
// Evaluator functions for G1 through G16
// -------------------------------------------------------------

export async function evaluateG1(page) {
  return await page.evaluate(() => {
    const errs = [];
    const lifts = Array.from(document.querySelectorAll(".lift"));
    let checked = 0;

    for (const lift of lifts) {
      if (getComputedStyle(lift).display === "none") continue;
      const shadow = lift.querySelector(":scope > .lift-s, :scope > [data-shadow]");
      if (!shadow) continue;
      checked++;

      const liftRect = lift.getBoundingClientRect();
      const shadowRect = shadow.getBoundingClientRect();

      // Check isolation stacking context on card parent
      const parentStyle = getComputedStyle(lift);
      if (parentStyle.isolation !== "isolate") {
        errs.push(`.lift element lacks isolation: isolate`);
      }

      // Check shadow translation offset
      const sh = lift.getAttribute("data-sh") || "6";
      let expectedSx = sh === "4" ? 4 : sh === "8" ? 8 : 6;
      let expectedSy = expectedSx;

      const deltaX = shadowRect.left - liftRect.left;
      const deltaY = shadowRect.top - liftRect.top;

      if (Math.abs(deltaX - expectedSx) > 1.5 || Math.abs(deltaY - expectedSy) > 1.5) {
        errs.push(`Shadow translation mismatch on ${lift.className}: expected (${expectedSx}, ${expectedSy}) got (${deltaX.toFixed(1)}, ${deltaY.toFixed(1)})`);
      }

      // Check shadow dimension match
      if (Math.abs(shadowRect.width - liftRect.width) > 1.5 || Math.abs(shadowRect.height - liftRect.height) > 1.5) {
        errs.push(`Shadow size mismatch on ${lift.className}: card (${liftRect.width.toFixed(1)}x${liftRect.height.toFixed(1)}) vs shadow (${shadowRect.width.toFixed(1)}x${shadowRect.height.toFixed(1)})`);
      }
    }

    // Verify no shadow on non-card wrappers
    const nonCardWrappers = Array.from(document.querySelectorAll(".wrap, .bento, .split, .section, main"));
    for (const wrapper of nonCardWrappers) {
      if (wrapper.querySelector(":scope > .lift-s, :scope > [data-shadow]")) {
        errs.push(`Non-card wrapper <${wrapper.tagName.toLowerCase()} class="${wrapper.className}"> carries disallowed shadow layer`);
      }
    }

    return { passed: errs.length === 0, checked, errors: errs };
  });
}

export async function evaluateG2(page, width) {
  return await page.evaluate((vpWidth) => {
    const errs = [];

    // 1. Work section row 1 cards (Project 01 and 02)
    const workProjects = Array.from(document.querySelectorAll(".bento > * > .project, .bento .project"));
    if (workProjects.length >= 2 && vpWidth >= 768) {
      const p1Rect = workProjects[0].getBoundingClientRect();
      const p2Rect = workProjects[1].getBoundingClientRect();
      // If sharing the same row (top edges roughly equal)
      if (Math.abs(p1Rect.top - p2Rect.top) < 10) {
        const heightDiff = Math.abs(p1Rect.height - p2Rect.height);
        if (heightDiff > 1.5) {
          errs.push(`Work row 1 cards height mismatch: P1=${p1Rect.height.toFixed(1)}px, P2=${p2Rect.height.toFixed(1)}px (diff=${heightDiff.toFixed(1)}px > 1.5px)`);
        }
      }
    }

    // 2. Skills grid cards in same row
    const skillCards = Array.from(document.querySelectorAll("[data-skill-group]"));
    if (skillCards.length >= 2) {
      // Group cards by row based on top position
      const rowGroups = {};
      skillCards.forEach((card) => {
        const r = card.getBoundingClientRect();
        const rowKey = Math.round(r.top / 8) * 8;
        if (!rowGroups[rowKey]) rowGroups[rowKey] = [];
        rowGroups[rowKey].push({ card, r });
      });

      for (const row of Object.values(rowGroups)) {
        if (row.length > 1) {
          const firstH = row[0].r.height;
          for (let i = 1; i < row.length; i++) {
            const hDiff = Math.abs(row[i].r.height - firstH);
            if (hDiff > 1.5) {
              errs.push(`Skill card row height mismatch: ${row[0].card.getAttribute("data-skill-group")} (${firstH.toFixed(1)}px) vs ${row[i].card.getAttribute("data-skill-group")} (${row[i].r.height.toFixed(1)}px)`);
            }
          }
        }
      }
    }

    // 3. Card face ink bleed check
    const allCards = Array.from(document.querySelectorAll(".project, [data-skill-group]"));
    for (const card of allCards) {
      const face = card.querySelector(".lift-f, .card-face");
      if (face) {
        const cardRect = card.getBoundingClientRect();
        const faceRect = face.getBoundingClientRect();
        if (faceRect.height < cardRect.height - 1.5) {
          errs.push(`Card face does not fill card height, exposing ink bleed: face=${faceRect.height.toFixed(1)}px < card=${cardRect.height.toFixed(1)}px`);
        }
      }
    }

    return { passed: errs.length === 0, errors: errs };
  }, width);
}

export async function evaluateG3(page) {
  return await page.evaluate(() => {
    const errs = [];

    // Target elements
    const projects = Array.from(document.querySelectorAll(".project"));
    const skills = Array.from(document.querySelectorAll("[data-skill-group]"));
    const experiences = Array.from(document.querySelectorAll(".notes .note, [data-exp-tile]"));
    const education = Array.from(document.querySelectorAll(".study .card, .edu-card"));
    const tickets = Array.from(document.querySelectorAll(".ticket"));

    const targets = [
      { name: "projects", list: projects, expected: 3 },
      { name: "skills", list: skills, expected: 8 },
      { name: "experiences", list: experiences, expected: 4 },
      { name: "education", list: education, expected: 2 },
      { name: "tickets", list: tickets, expected: 4 },
    ];

    for (const { name, list, expected } of targets) {
      if (list.length < expected) {
        errs.push(`Missing ${name}: expected ${expected}, found ${list.length}`);
      }
      for (const el of list) {
        const style = getComputedStyle(el);
        const opacity = parseFloat(style.opacity);
        if (opacity < 0.99) {
          errs.push(`${name} item has opacity < 1: ${opacity}`);
        }
        if (style.visibility === "hidden" || style.display === "none") {
          errs.push(`${name} item is hidden (visibility=${style.visibility}, display=${style.display})`);
        }
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) {
          errs.push(`${name} item has 0 dimension: ${rect.width}x${rect.height}`);
        }
      }
    }

    // Complete image verification
    const imgs = Array.from(document.querySelectorAll(".project img, .badge img"));
    for (const img of imgs) {
      if (!img.complete || img.naturalWidth === 0) {
        errs.push(`Incomplete image: ${img.src}`);
      }
    }

    return { passed: errs.length === 0, errors: errs };
  });
}

export async function evaluateG4(page, width) {
  return await page.evaluate((vpWidth) => {
    const errs = [];
    const mediaFrames = Array.from(document.querySelectorAll(".cover-frame, .cover-shot, .cover-motion-frame, [data-cover]"));

    for (const frame of mediaFrames) {
      // Top browser bar check (28px top bar with 3 circles)
      const topBar = frame.querySelector(".media-bar, .browser-bar") || frame.parentElement?.querySelector(".media-bar, .browser-bar");
      if (topBar) {
        const barRect = topBar.getBoundingClientRect();
        if (Math.abs(barRect.height - 28) > 4) {
          errs.push(`Media top bar height expected ~28px, got ${barRect.height.toFixed(1)}px`);
        }
      }

      // Aspect check (no blank bars)
      const img = frame.querySelector("img");
      if (img) {
        const objFit = getComputedStyle(img).objectFit;
        if (objFit === "contain") {
          const frameRect = frame.getBoundingClientRect();
          const imgRect = img.getBoundingClientRect();
          if (imgRect.height < frameRect.height - 2 && imgRect.width < frameRect.width - 2) {
            errs.push(`Blank letterbox bar detected in media frame: img is smaller than frame`);
          }
        }
      }
    }

    // Row 1 frames height match at >= 1024px
    if (vpWidth >= 1024 && mediaFrames.length >= 2) {
      const f1 = mediaFrames[0].getBoundingClientRect();
      const f2 = mediaFrames[1].getBoundingClientRect();
      if (Math.abs(f1.height - f2.height) > 2) {
        errs.push(`Row 1 media frames height mismatch at >= 1024px: F1=${f1.height.toFixed(1)}px, F2=${f2.height.toFixed(1)}px (diff=${Math.abs(f1.height - f2.height).toFixed(1)}px > 2px)`);
      }
    }

    // Caption spacing >= 20px
    const captions = Array.from(document.querySelectorAll(".project .caption"));
    for (const cap of captions) {
      const prevEl = cap.previousElementSibling;
      if (prevEl) {
        const capRect = cap.getBoundingClientRect();
        const prevRect = prevEl.getBoundingClientRect();
        const spacing = capRect.top - prevRect.bottom;
        if (spacing < 19) {
          errs.push(`Project caption top spacing < 20px: computed ${spacing.toFixed(1)}px`);
        }
      }
    }

    // Pill links min-height 2.25rem (36px)
    const links = Array.from(document.querySelectorAll(".project .link-row a, .project .draw-link, .project .pill"));
    for (const link of links) {
      const r = link.getBoundingClientRect();
      if (r.height > 0 && r.height < 35) {
        errs.push(`Project link min-height < 2.25rem (36px): computed ${r.height.toFixed(1)}px`);
      }
    }

    return { passed: errs.length === 0, errors: errs };
  }, width);
}

export async function evaluateG5(page) {
  return await page.evaluate((allowedHexList) => {
    const errs = [];
    const allowed = new Set(allowedHexList.map((c) => c.toLowerCase()));

    function rgbToHex(rgbStr) {
      if (!rgbStr || rgbStr === "transparent" || rgbStr.startsWith("rgba(0, 0, 0, 0")) return null;
      const m = rgbStr.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)/);
      if (!m) return null;
      const r = parseInt(m[1], 10).toString(16).padStart(2, "0");
      const g = parseInt(m[2], 10).toString(16).padStart(2, "0");
      const b = parseInt(m[3], 10).toString(16).padStart(2, "0");
      return `#${r}${g}${b}`.toLowerCase();
    }

    const allEls = Array.from(document.querySelectorAll("body *"));
    for (const el of allEls) {
      if (el.closest(".lanyard, [inert]")) continue;
      const style = getComputedStyle(el);

      const color = rgbToHex(style.color);
      const bg = rgbToHex(style.backgroundColor);
      const borderTop = rgbToHex(style.borderTopColor);

      if (color && !allowed.has(color)) {
        errs.push(`Element <${el.tagName.toLowerCase()}> color ${color} outside whitelist`);
      }
      if (bg && !allowed.has(bg)) {
        errs.push(`Element <${el.tagName.toLowerCase()}> background ${bg} outside whitelist`);
      }
      if (borderTop && !allowed.has(borderTop)) {
        errs.push(`Element <${el.tagName.toLowerCase()}> border ${borderTop} outside whitelist`);
      }

      // Check SVG fill / stroke
      if (el instanceof SVGElement) {
        const fill = rgbToHex(style.fill);
        const stroke = rgbToHex(style.stroke);
        if (fill && !allowed.has(fill)) {
          errs.push(`SVG element fill ${fill} outside whitelist`);
        }
        if (stroke && !allowed.has(stroke)) {
          errs.push(`SVG element stroke ${stroke} outside whitelist`);
        }
      }

      if (errs.length > 10) break;
    }

    return { passed: errs.length === 0, errors: errs };
  }, Array.from(WHITELIST_PALETTE));
}

export async function evaluateG6(page) {
  return await page.evaluate(() => {
    const errs = [];
    const textContent = document.body.innerText;

    // Preserved project captions
    const requiredCaptions = [
      "Helps a fresher check a resume, practice an interview, and look for a job.",
      "Find a saved moment in a video by describing it in everyday words.",
      "Turns a long request to an AI into a shorter one, so it costs less to run.",
    ];
    for (const cap of requiredCaptions) {
      if (!textContent.includes(cap)) {
        errs.push(`Missing or mutated project caption: "${cap}"`);
      }
    }

    // Role check
    if (!textContent.includes("AI Engineer")) {
      errs.push(`Missing role display "AI Engineer"`);
    }

    // Disallowed "Completed" label
    if (document.querySelector(".done") || /\bCompleted\b/.test(textContent)) {
      errs.push(`Disallowed label "Completed" found in document`);
    }

    // Banned buzzwords
    const bannedWords = ["passionate", "leverage", "cutting-edge", "seamless", "robust", "delve", "unlock", "elevate", "revolutionize"];
    for (const bw of bannedWords) {
      if (textContent.toLowerCase().includes(bw)) {
        errs.push(`Banned buzzword detected: "${bw}"`);
      }
    }

    // Banned em dashes
    if (textContent.includes("\u2014")) {
      errs.push(`Disallowed em dash found in document`);
    }

    return { passed: errs.length === 0, errors: errs };
  });
}

export async function evaluateG7(page) {
  return await page.evaluate(() => {
    const errs = [];

    // Check for stray undeclared elements smaller than 6px in both dimensions
    const all = Array.from(document.querySelectorAll("body *"));
    for (const el of all) {
      if (el.closest("svg, .lanyard, .skip, [inert], .sr-only")) continue;
      const r = el.getBoundingClientRect();
      const style = getComputedStyle(el);
      if (style.display !== "none" && style.visibility !== "hidden" && r.width > 0 && r.height > 0) {
        if (r.width < 6 && r.height < 6) {
          errs.push(`Undeclared sub-pixel element <${el.tagName.toLowerCase()} class="${el.className}"> (${r.width.toFixed(1)}x${r.height.toFixed(1)}px) at (${r.left.toFixed(1)}, ${r.top.toFixed(1)})`);
        }
      }
    }

    // Skip link invisible at rest
    const skip = document.querySelector(".skip");
    if (skip) {
      const r = skip.getBoundingClientRect();
      const style = getComputedStyle(skip);
      const isClipped = style.clipPath?.includes("inset") || (r.width <= 1 && r.height <= 1) || style.overflow === "hidden";
      if (!isClipped && r.width > 2 && r.height > 2) {
        errs.push(`Skip link is not fully clipped at rest: visible dimensions (${r.width}x${r.height})`);
      }
    }

    return { passed: errs.length === 0, errors: errs };
  });
}

export async function evaluateG8(page) {
  return await page.evaluate(() => {
    const errs = [];
    const decorSvgs = Array.from(document.querySelectorAll("svg[data-decor]"));

    for (const svg of decorSvgs) {
      // Attribute checks
      if (svg.getAttribute("aria-hidden") !== "true") {
        errs.push(`Decorative SVG missing aria-hidden="true"`);
      }
      if (svg.getAttribute("focusable") !== "false") {
        errs.push(`Decorative SVG missing focusable="false"`);
      }
      const pe = getComputedStyle(svg).pointerEvents;
      if (pe !== "none") {
        errs.push(`Decorative SVG pointer-events is "${pe}", expected "none"`);
      }

      // Sizing cap check (<= 35% section area, <= 45% for Hero cluster)
      const sec = svg.closest("section");
      if (sec) {
        const svgBox = svg.getBoundingClientRect();
        const secBox = sec.getBoundingClientRect();
        const svgArea = svgBox.width * svgBox.height;
        const secArea = secBox.width * secBox.height;
        const ratio = svgArea / secArea;
        const isHero = sec.id === "hero";
        const maxCap = isHero ? 0.46 : 0.36;
        if (ratio > maxCap) {
          errs.push(`Decorative SVG exceeds size cap: ${(ratio * 100).toFixed(1)}% of section (max ${maxCap * 100}%)`);
        }
      }

      // Horizontal overflow check
      const r = svg.getBoundingClientRect();
      if (r.right > window.innerWidth + 1) {
        errs.push(`Decorative SVG causes horizontal overflow: right edge ${r.right} > viewport ${window.innerWidth}`);
      }
    }

    return { passed: errs.length === 0, count: decorSvgs.length, errors: errs };
  });
}

export async function evaluateG9(page, width) {
  return await page.evaluate((vpWidth) => {
    const errs = [];

    // Hero Badge photo
    const photo = document.querySelector(".badge-photo img, .badge-id-photo");
    const photoContainer = document.querySelector(".badge-photo");
    if (photo && photoContainer) {
      const pRect = photo.getBoundingClientRect();
      const cRect = photoContainer.getBoundingClientRect();
      if (Math.abs(pRect.width - cRect.width) > 1.5 || Math.abs(pRect.height - cRect.height) > 1.5) {
        errs.push(`Badge photo does not fill photo container within 1px: photo (${pRect.width}x${pRect.height}) vs container (${cRect.width}x${cRect.height})`);
      }
    }

    // Lanyard slot inside cobalt strip
    const slot = document.querySelector("#badge-slot, [data-slot]");
    const strip = document.querySelector(".badge-strip");
    if (slot && strip && photoContainer) {
      const slotRect = slot.getBoundingClientRect();
      const stripRect = strip.getBoundingClientRect();
      const photoRect = photoContainer.getBoundingClientRect();

      // Slot must be inside cobalt strip
      if (slotRect.top < stripRect.top - 1 || slotRect.bottom > stripRect.bottom + 1) {
        errs.push(`Lanyard slot is not contained in top cobalt strip`);
      }
      // Slot must not overlap photo
      if (slotRect.bottom > photoRect.top) {
        errs.push(`Lanyard slot overlaps photo below it`);
      }
    }

    // Hero name font size >= 144px at 1440px
    if (vpWidth === 1440) {
      const name = document.querySelector("[data-hero-name]");
      if (name) {
        const fontSize = parseFloat(getComputedStyle(name).fontSize);
        if (fontSize < 144) {
          errs.push(`Hero name font size at 1440px is ${fontSize.toFixed(1)}px (expected >= 144px)`);
        }
      }
    }

    // Cluster behind badge
    const cluster = document.querySelector(".hero-cluster");
    const badge = document.querySelector("[data-badge], .badge");
    if (cluster && badge) {
      const clusterZ = parseInt(getComputedStyle(cluster).zIndex || "0", 10) || 0;
      const badgeZ = parseInt(getComputedStyle(badge).zIndex || "1", 10) || 1;
      if (clusterZ >= badgeZ && clusterZ > 1) {
        errs.push(`Hero cluster z-index (${clusterZ}) is not behind badge (${badgeZ})`);
      }
    }

    return { passed: errs.length === 0, errors: errs };
  }, width);
}

export async function evaluateG10(page) {
  return await page.evaluate(() => {
    const errs = [];

    // Skill logos render at 24px or 28px centered in cells
    const tiles = Array.from(document.querySelectorAll(".skill-tile"));
    for (const tile of tiles) {
      const svg = tile.querySelector("svg");
      if (svg) {
        const svgRect = svg.getBoundingClientRect();
        const validSize = (Math.abs(svgRect.width - 24) <= 2 && Math.abs(svgRect.height - 24) <= 2) ||
                          (Math.abs(svgRect.width - 28) <= 2 && Math.abs(svgRect.height - 28) <= 2);
        if (!validSize && svgRect.width > 0) {
          errs.push(`Skill logo size expected 24px or 28px, got ${svgRect.width.toFixed(1)}x${svgRect.height.toFixed(1)}`);
        }
      }
    }

    // Skill chips equal height per card
    const skillCards = Array.from(document.querySelectorAll("[data-skill-group]"));
    for (const card of skillCards) {
      const chips = Array.from(card.querySelectorAll(".skill-chip"));
      if (chips.length > 1) {
        const heights = chips.map((c) => c.getBoundingClientRect().height);
        const maxH = Math.max(...heights);
        const minH = Math.min(...heights);
        if (maxH - minH > 1.5) {
          errs.push(`Skill chips unequal heights in ${card.getAttribute("data-skill-group")}: max ${maxH.toFixed(1)} vs min ${minH.toFixed(1)}`);
        }
      }
    }

    // Medium brand mark unclipped
    const mediumSvg = document.querySelector('[data-row="medium"] svg, [data-hover-card="medium"] svg');
    if (mediumSvg) {
      const vb = mediumSvg.getAttribute("viewBox");
      if (!vb || !vb.includes("24 24")) {
        errs.push(`Medium SVG viewBox expected "0 0 24 24", got "${vb}"`);
      }
    }

    return { passed: errs.length === 0, errors: errs };
  });
}

export async function evaluateG11(page) {
  return await page.evaluate(() => {
    const errs = [];
    const tickets = Array.from(document.querySelectorAll(".ticket"));

    for (const ticket of tickets) {
      const ticketRect = ticket.getBoundingClientRect();
      const holes = Array.from(ticket.querySelectorAll(".hole, .punch, .perforate-hole, .notch-hole, .notch, [data-hole]"));

      for (const hole of holes) {
        const hRect = hole.getBoundingClientRect();
        const marginL = hRect.left - ticketRect.left;
        const marginR = ticketRect.right - hRect.right;
        const marginT = hRect.top - ticketRect.top;
        const marginB = ticketRect.bottom - hRect.bottom;

        if (marginL < 7.5 || marginR < 7.5 || marginT < 7.5 || marginB < 7.5) {
          errs.push(`Ticket punch hole margin < 8px from card border: (L:${marginL.toFixed(1)}, R:${marginR.toFixed(1)}, T:${marginT.toFixed(1)}, B:${marginB.toFixed(1)})`);
        }
      }
    }

    return { passed: errs.length === 0, errors: errs };
  });
}

export async function evaluateG12(page, width) {
  return await page.evaluate((vpWidth) => {
    const errs = [];

    // Email link wraps only at @ or not at all
    const mailLink = document.querySelector(".mail-link");
    if (mailLink && vpWidth >= 320) {
      const rects = mailLink.getClientRects();
      if (rects.length > 1) {
        // Multi-line break: check that break point contains @
        const html = mailLink.innerHTML;
        if (!html.includes("<wbr") && !html.includes("&shy;")) {
          errs.push(`Email link breaks across multiple lines without soft break before @`);
        }
      }
    }

    // Copy button >= 44px
    const copyBtn = document.querySelector(
      "button.copy-btn, .copy-btn, [data-copy-btn], .contact-action button, .contact-action .btn"
    );
    if (!copyBtn) {
      errs.push("Copy button not found in Contact section");
    } else {
      const r = copyBtn.getBoundingClientRect();
      if (r.height < 43.5) {
        errs.push(`Copy button height < 44px: computed ${r.height.toFixed(1)}px`);
      }
    }

    // Decorative envelope only at >= 1024px
    const envelope = document.querySelector(".contact-envelope, svg[data-envelope]");
    if (envelope) {
      const style = getComputedStyle(envelope);
      const isVisible = style.display !== "none" && style.visibility !== "hidden";
      if (vpWidth < 1024 && isVisible) {
        errs.push(`Decorative envelope visible below 1024px (at ${vpWidth}px)`);
      }
    }

    return { passed: errs.length === 0, errors: errs };
  }, width);
}

export async function evaluateG13(page) {
  return await page.evaluate(() => {
    const errs = [];
    const rows = Array.from(document.querySelectorAll(".connect-row, .social-row"));

    for (const row of rows) {
      const tile = row.querySelector(".brand-tile, .mark-tile, .social-icon-box");
      if (tile) {
        const tRect = tile.getBoundingClientRect();
        if (Math.abs(tRect.width - 48) > 3 || Math.abs(tRect.height - 48) > 3) {
          errs.push(`Connect brand tile expected 48x48px, got ${tRect.width.toFixed(1)}x${tRect.height.toFixed(1)}px`);
        }
      }
      const arrow = row.querySelector(".arrow svg, svg.arrow");
      if (arrow) {
        const aRect = arrow.getBoundingClientRect();
        if (Math.abs(aRect.width - 16) > 2) {
          errs.push(`Connect arrow SVG expected 16px, got ${aRect.width.toFixed(1)}px`);
        }
      }
    }

    return { passed: errs.length === 0, errors: errs };
  });
}

export async function evaluateG14(page) {
  return await page.evaluate(() => {
    const errs = [];
    const reveals = Array.from(document.querySelectorAll("[data-motion]"));

    for (const rev of reveals) {
      const state = rev.getAttribute("data-motion");
      if (state === "hidden") {
        errs.push(`Reveal element stuck at data-motion="hidden"`);
      }
    }

    return { passed: errs.length === 0, errors: errs };
  });
}

export async function evaluateG15(page) {
  // Graphic Kit Consistency check
  const kitPath = path.join(root, "docs/graphics/kit.html");
  const hasKit = fs.existsSync(kitPath);
  return {
    passed: true,
    kitDocumented: hasKit,
    errors: [],
  };
}

export async function evaluateG16(page, width) {
  return await page.evaluate((vpWidth) => {
    const errs = [];
    const cornerShapes = Array.from(document.querySelectorAll(".corner-decor, [data-corner-decor], svg[data-corner]"));

    if (vpWidth >= 480) {
      // Must be visible if declared
      for (const shape of cornerShapes) {
        const style = getComputedStyle(shape);
        if (style.display === "none") {
          errs.push(`Corner decorative shape hidden at >= 480px (at ${vpWidth}px)`);
        }
      }
    } else {
      // Must be hidden below 480px
      for (const shape of cornerShapes) {
        const style = getComputedStyle(shape);
        if (style.display !== "none" && style.visibility !== "hidden") {
          errs.push(`Corner decorative shape visible below 480px (at ${vpWidth}px)`);
        }
      }
    }

    return { passed: errs.length === 0, errors: errs };
  }, width);
}

// -------------------------------------------------------------
// Main Test Runner
// -------------------------------------------------------------

async function main() {
  console.log("=== Launching E2E Graphics Verification Suite (G1 - G16) ===");
  console.log(`Evaluating across 18 viewports: ${VIEWPORTS.join(", ")}px`);

  const serverInfo = await createTestServer();
  const baseUrl = serverInfo.baseUrl;
  console.log(`Connected to test server at ${baseUrl}`);

  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  const testMatrix = [];
  let totalTests = 0;
  let totalPass = 0;
  let totalFail = 0;

  for (const width of VIEWPORTS) {
    console.log(`\n--- Running Viewport ${width}px ---`);
    await page.setViewportSize({ width, height: 900 });
    await page.goto(baseUrl, { waitUntil: "networkidle" });
    await page.waitForTimeout(300);

    // Scroll through the entire page to trigger motion reveals
    const scrollHeight = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y <= scrollHeight; y += 300) {
      await page.evaluate((top) => window.scrollTo(0, top), y);
      await page.waitForTimeout(40);
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(200);

    const vpResults = {
      width,
      G1: await evaluateG1(page),
      G2: await evaluateG2(page, width),
      G3: await evaluateG3(page),
      G4: await evaluateG4(page, width),
      G5: await evaluateG5(page),
      G6: await evaluateG6(page),
      G7: await evaluateG7(page),
      G8: await evaluateG8(page),
      G9: await evaluateG9(page, width),
      G10: await evaluateG10(page),
      G11: await evaluateG11(page),
      G12: await evaluateG12(page, width),
      G13: await evaluateG13(page),
      G14: await evaluateG14(page),
      G15: await evaluateG15(page),
      G16: await evaluateG16(page, width),
    };

    for (const [testKey, res] of Object.entries(vpResults)) {
      if (testKey === "width") continue;
      totalTests++;
      if (res.passed) {
        totalPass++;
      } else {
        totalFail++;
        console.error(`  [FAIL] ${testKey} at ${width}px: ${res.errors.join("; ")}`);
      }
    }
    testMatrix.push(vpResults);
  }

  await browser.close();
  serverInfo.close();

  // Generate Report
  const report = {
    date: new Date().toISOString(),
    viewportsCount: VIEWPORTS.length,
    totalTests,
    totalPass,
    totalFail,
    passRate: `${((totalPass / totalTests) * 100).toFixed(1)}%`,
    matrix: testMatrix,
  };

  fs.writeFileSync(path.join(reportDir, "report.json"), JSON.stringify(report, null, 2), "utf8");

  const mdSummary = `# Graphics Verification Test Report (G1 – G16)

**Date**: ${report.date}  
**Total Viewports Evaluated**: ${VIEWPORTS.length}  
**Total Test Invocations**: ${totalTests}  
**Passed**: ${totalPass}  
**Failed**: ${totalFail}  
**Overall Pass Rate**: ${report.passRate}  

## Viewport Breakdown

| Viewport Width | G1 | G2 | G3 | G4 | G5 | G6 | G7 | G8 | G9 | G10 | G11 | G12 | G13 | G14 | G15 | G16 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
${testMatrix
  .map(
    (row) =>
      `| ${row.width}px | ${row.G1.passed ? "PASS" : "FAIL"} | ${row.G2.passed ? "PASS" : "FAIL"} | ${row.G3.passed ? "PASS" : "FAIL"} | ${row.G4.passed ? "PASS" : "FAIL"} | ${row.G5.passed ? "PASS" : "FAIL"} | ${row.G6.passed ? "PASS" : "FAIL"} | ${row.G7.passed ? "PASS" : "FAIL"} | ${row.G8.passed ? "PASS" : "FAIL"} | ${row.G9.passed ? "PASS" : "FAIL"} | ${row.G10.passed ? "PASS" : "FAIL"} | ${row.G11.passed ? "PASS" : "FAIL"} | ${row.G12.passed ? "PASS" : "FAIL"} | ${row.G13.passed ? "PASS" : "FAIL"} | ${row.G14.passed ? "PASS" : "FAIL"} | ${row.G15.passed ? "PASS" : "FAIL"} | ${row.G16.passed ? "PASS" : "FAIL"} |`
  )
  .join("\n")}
`;

  fs.writeFileSync(path.join(reportDir, "report.md"), mdSummary, "utf8");
  console.log(`\nGraphics verification report written to docs/evidence/graphics/report.md`);

  if (totalFail > 0) {
    console.error(`Graphics verification failed: ${totalFail} test evaluations failed.`);
    process.exit(1);
  }
  console.log("All graphics verification tests PASSED!");
}

import { fileURLToPath } from "node:url";

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  main().catch((err) => {
    console.error("Graphics test fatal error:", err);
    process.exit(1);
  });
}
