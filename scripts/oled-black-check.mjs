import { chromium } from "playwright";

const base = process.env.AUDIT_URL || "http://127.0.0.1:3000";

function channel(color) {
  const match = String(color).match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  return match ? [Number(match[1]), Number(match[2]), Number(match[3])] : null;
}

const sample = () => {
  const transparent = (color) => color === "transparent" || /rgba\(\s*0\s*,\s*0\s*,\s*0\s*,\s*0\s*\)/.test(color);
  const root = getComputedStyle(document.documentElement);
  const body = getComputedStyle(document.body);
  const frames = [];
  for (const el of document.querySelectorAll("body *")) {
    const style = getComputedStyle(el);
    if (style.display === "none" || style.visibility === "hidden") continue;
    for (const side of ["Top", "Right", "Bottom", "Left"]) {
      const width = parseFloat(style[`border${side}Width`]);
      const borderStyle = style[`border${side}Style`];
      if (width >= 2 && borderStyle !== "none" && borderStyle !== "hidden") {
        frames.push({
          cls: String(el.className || el.tagName).slice(0, 80),
          side,
          width,
          borderStyle,
          color: style[`border${side}Color`],
        });
        break;
      }
    }
  }
  const slabs = [...document.querySelectorAll(".lift-s")].map((el) => {
    const style = getComputedStyle(el);
    return { bg: style.backgroundColor, transform: style.transform, display: style.display };
  });
  const hardShadow = [...document.querySelectorAll(".cert-nav, .nav-theme, .nav-menu, .nav-sheet")].map((el) => {
    const style = getComputedStyle(el);
    return { cls: el.className, shadow: style.boxShadow };
  });
  return {
    theme: document.documentElement.dataset.theme,
    paper: root.getPropertyValue("--paper").trim(),
    paper2: root.getPropertyValue("--paper-2").trim(),
    ink: root.getPropertyValue("--ink").trim(),
    night: root.getPropertyValue("--night").trim(),
    profile: root.getPropertyValue("--profile").trim(),
    htmlBg: root.backgroundColor,
    bodyColor: body.color,
    themeColor: [...document.querySelectorAll('meta[name="theme-color"]')].map((m) => ({
      media: m.getAttribute("media"),
      content: m.getAttribute("content"),
    })),
    frameCount: frames.length,
    frames: frames.slice(0, 12),
    paintedSlabs: slabs.filter((s) => s.display !== "none" && !transparent(s.bg)).length,
    offsetSlabs: slabs.filter((s) => s.transform && s.transform !== "none").length,
    hardShadow: hardShadow.filter((s) => s.shadow && s.shadow !== "none"),
  };
};

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(base, { waitUntil: "networkidle" });

const black = (value) => {
  const v = String(value).trim().toLowerCase();
  return v === "#000" || v === "#000000";
};

const failures = [];
for (const theme of ["light", "dark"]) {
  await page.evaluate((next) => {
    document.documentElement.dataset.theme = next;
    document.documentElement.style.colorScheme = next;
  }, theme);
  const shot = await page.evaluate(sample);
  console.log(`\n=== ${theme} ===`);
  console.log(JSON.stringify(shot, null, 2));

  const html = channel(shot.htmlBg);
  const ink = channel(shot.bodyColor);
  if (theme === "dark" && !black(shot.paper)) {
    failures.push(`dark --paper is ${shot.paper}, want #000000`);
  }
  if (theme === "dark" && !black(shot.paper2)) {
    failures.push(`dark --paper-2 is ${shot.paper2}, want #000000`);
  }
  if (theme === "dark" && (!html || html.some((n) => n !== 0))) {
    failures.push(`dark html background is ${shot.htmlBg}, want rgb(0, 0, 0)`);
  }
  if (theme === "light" && !black(shot.ink)) {
    failures.push(`light --ink is ${shot.ink}, want #000000`);
  }
  if (theme === "light" && (!ink || ink.some((n) => n !== 0))) {
    failures.push(`light text is ${shot.bodyColor}, want rgb(0, 0, 0)`);
  }
  if (theme === "light" && !black(shot.profile)) {
    failures.push(`light --profile is ${shot.profile}, want #000000`);
  }
  if (!black(shot.night)) {
    failures.push(`${theme} --night is ${shot.night}, want #000000`);
  }
  if (shot.frameCount > 0) {
    failures.push(`${theme} has ${shot.frameCount} frames of 2px or thicker`);
  }
  if (shot.paintedSlabs > 0) {
    failures.push(`${theme} paints ${shot.paintedSlabs} offset slabs`);
  }
  if (shot.offsetSlabs > 0) {
    failures.push(`${theme} offsets ${shot.offsetSlabs} slabs`);
  }
  if (shot.hardShadow.length > 0) {
    failures.push(`${theme} hard shadows: ${shot.hardShadow.map((s) => s.cls).join(", ")}`);
  }
}

const darkMeta = await page.evaluate(() => {
  document.documentElement.dataset.theme = "dark";
  return [...document.querySelectorAll('meta[name="theme-color"]')]
    .filter((m) => (m.getAttribute("media") || "").includes("dark"))
    .map((m) => m.getAttribute("content"));
});
if (!darkMeta.some((c) => c && c.toLowerCase() === "#000000")) {
  failures.push(`dark theme-color meta is ${darkMeta.join(", ") || "(missing)"}, want #000000`);
}

await browser.close();
if (failures.length) {
  console.log("\nRED");
  for (const line of failures) console.log(`- ${line}`);
  process.exit(1);
}
console.log("\nGREEN");
