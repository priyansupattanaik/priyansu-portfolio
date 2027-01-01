import * as THREE from "three";
import { profile } from "@/content/profile";

export type BadgeThemeMode = "light" | "dark";

function readCssToken(name: string, fallback: string): string {
  if (typeof window === "undefined") return fallback;
  const val = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return val || fallback;
}

export interface LanyardTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  dispose: () => void;
}

export interface CardTextureSet {
  frontMap: THREE.CanvasTexture;
  backMap: THREE.CanvasTexture;
  dispose: () => void;
}

/**
 * Generates matching 256x512 Herringbone Nylon PBR textures:
 * - Albedo: Royal Cobalt (#2944ec) V-chevron twill ribs, #1b30b8 edge piping,
 *   dashed edge stitching, and tone-on-tone jacquard "PRIYANSU // R&D" weave.
 * - Bump: Raised herringbone weave + stitching + bartack relief.
 * - Roughness: Matte nylon fibers with slightly smoother selvedge piping.
 */
export function createLanyardTextures(): LanyardTextureSet {
  const W = 256;
  const H = 512;

  const albedoCanvas = document.createElement("canvas");
  albedoCanvas.width = W;
  albedoCanvas.height = H;
  const aCtx = albedoCanvas.getContext("2d")!;

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = W;
  bumpCanvas.height = H;
  const bCtx = bumpCanvas.getContext("2d")!;

  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = W;
  roughCanvas.height = H;
  const rCtx = roughCanvas.getContext("2d")!;

  // Base fills
  aCtx.fillStyle = "#2944ec";
  aCtx.fillRect(0, 0, W, H);

  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, W, H);

  rCtx.fillStyle = "#d4d4d4"; // ~0.83 roughness base
  rCtx.fillRect(0, 0, W, H);

  // V-chevron herringbone twill ribs
  const ribSpacing = 12;
  const halfW = W / 2;
  for (let y = -W; y < H + W; y += ribSpacing) {
    const isAlt = Math.floor((y + W) / ribSpacing) % 2 === 0;
    // Left half slopes down-right toward center, right half slopes down-left toward center
    aCtx.strokeStyle = isAlt ? "rgba(62, 92, 255, 0.42)" : "rgba(24, 42, 184, 0.46)";
    aCtx.lineWidth = 4.5;
    aCtx.beginPath();
    aCtx.moveTo(16, y);
    aCtx.lineTo(halfW, y + halfW * 0.65);
    aCtx.lineTo(W - 16, y);
    aCtx.stroke();

    bCtx.strokeStyle = isAlt ? "rgba(230, 230, 230, 0.65)" : "rgba(48, 48, 48, 0.65)";
    bCtx.lineWidth = 4.2;
    bCtx.beginPath();
    bCtx.moveTo(16, y);
    bCtx.lineTo(halfW, y + halfW * 0.65);
    bCtx.lineTo(W - 16, y);
    bCtx.stroke();

    rCtx.strokeStyle = isAlt ? "rgba(195, 195, 195, 0.45)" : "rgba(235, 235, 235, 0.45)";
    rCtx.lineWidth = 4.2;
    rCtx.beginPath();
    rCtx.moveTo(16, y);
    rCtx.lineTo(halfW, y + halfW * 0.65);
    rCtx.lineTo(W - 16, y);
    rCtx.stroke();
  }

  // Fine cross-warp micro-threads for woven nylon grain
  bCtx.fillStyle = "rgba(255, 255, 255, 0.08)";
  for (let y = 0; y < H; y += 4) {
    bCtx.fillRect(18, y, W - 36, 1.2);
  }

  // Tone-on-tone jacquard "PRIYANSU // R&D" weave lettering down the center
  const drawJacquard = (ctx: CanvasRenderingContext2D, color: string) => {
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.font = "700 26px 'Hanken Grotesk', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = color;
    ctx.fillText("PRIYANSU // R&D", -128, 0);
    ctx.fillText("PRIYANSU // R&D", 128, 0);
    ctx.restore();
  };
  drawJacquard(aCtx, "rgba(18, 34, 152, 0.36)");
  drawJacquard(bCtx, "rgba(210, 210, 210, 0.35)");
  drawJacquard(rCtx, "rgba(165, 165, 165, 0.5)");

  // Darker woven edge piping (#1b30b8)
  const pipeW = 18;
  aCtx.fillStyle = "#1b30b8";
  aCtx.fillRect(0, 0, pipeW, H);
  aCtx.fillRect(W - pipeW, 0, pipeW, H);

  bCtx.fillStyle = "#a8a8a8";
  bCtx.fillRect(0, 0, pipeW, H);
  bCtx.fillRect(W - pipeW, 0, pipeW, H);

  rCtx.fillStyle = "#b8b8b8";
  rCtx.fillRect(0, 0, pipeW, H);
  rCtx.fillRect(W - pipeW, 0, pipeW, H);

  // Dashed edge stitching inside the piping
  const drawEdgeStitch = (
    ctx: CanvasRenderingContext2D,
    color: string,
    width: number,
  ) => {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.moveTo(24, 0);
    ctx.lineTo(24, H);
    ctx.moveTo(W - 24, 0);
    ctx.lineTo(W - 24, H);
    ctx.stroke();
    ctx.restore();
  };

  drawEdgeStitch(aCtx, "#6e87ff", 2.4);
  drawEdgeStitch(bCtx, "#ffffff", 2.6);
  drawEdgeStitch(rCtx, "#9c9c9c", 2.4);

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.ClampToEdgeWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(1, 3.2);
  map.anisotropy = 8;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.ClampToEdgeWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(1, 3.2);
  bumpMap.anisotropy = 8;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.ClampToEdgeWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(1, 3.2);
  roughnessMap.anisotropy = 8;

  return {
    map,
    bumpMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
    },
  };
}

/**
 * Generates a procedural metallic EMV smart-card contact-pad CanvasTexture.
 */
export function createEmvChipTexture(): THREE.CanvasTexture {
  const W = 256;
  const H = 200;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  // Brushed gold-champagne base
  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, "#e7cd8a");
  grad.addColorStop(0.5, "#f5e3af");
  grad.addColorStop(1, "#c9a85c");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Micro-brushed horizontal lines
  ctx.fillStyle = "rgba(255, 255, 255, 0.14)";
  for (let y = 0; y < H; y += 3) {
    ctx.fillRect(0, y, W, 1);
  }

  // Contact pad grooves
  ctx.strokeStyle = "#7a5e22";
  ctx.lineWidth = 4;
  ctx.lineJoin = "round";

  // Outer inset frame
  ctx.strokeRect(10, 10, W - 20, H - 20);

  // Vertical & horizontal pad divisions
  const xL = 78;
  const xR = W - 78;
  const y1 = 68;
  const y2 = 132;

  ctx.beginPath();
  ctx.moveTo(xL, 10);
  ctx.lineTo(xL, H - 10);
  ctx.moveTo(xR, 10);
  ctx.lineTo(xR, H - 10);

  ctx.moveTo(10, y1);
  ctx.lineTo(xL, y1);
  ctx.moveTo(10, y2);
  ctx.lineTo(xL, y2);

  ctx.moveTo(xR, y1);
  ctx.lineTo(W - 10, y1);
  ctx.moveTo(xR, y2);
  ctx.lineTo(W - 10, y2);

  // Center rounded module
  ctx.roundRect(xL + 14, 42, xR - xL - 28, H - 84, 14);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawCode128Barcode(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  seedText: string,
  inkColor: string,
) {
  const pattern = [2, 1, 1, 2, 3, 2, 1, 2, 2, 1, 3, 1, 2, 1, 1, 3, 2, 2, 1, 2, 1, 3, 1, 2, 2, 1, 2, 3, 1, 1];
  const codes = [...seedText.replaceAll(" ", "")].map((c) => c.charCodeAt(0));
  const bars: number[] = [];
  for (let i = 0; i < 36; i++) {
    const code = codes[i % codes.length] ?? 65;
    bars.push(pattern[(i + code) % pattern.length] ?? 1);
  }
  const totalUnits = bars.reduce((acc, v) => acc + v * 1.6, 0);
  const unitW = w / totalUnits;

  ctx.fillStyle = inkColor;
  let cx = x;
  bars.forEach((units, idx) => {
    const barW = units * unitW;
    if (idx % 2 === 0) {
      ctx.fillRect(cx, y, Math.max(1.5, barW * 1.05), h);
    }
    cx += barW * 1.6;
  });
}

function drawFrontCardCanvas(
  canvas: HTMLCanvasElement,
  theme: BadgeThemeMode,
  portraitImg: HTMLImageElement | null,
) {
  const W = 810;
  const H = 1284;
  const ctx = canvas.getContext("2d")!;
  const isDark = theme === "dark";

  // Palette tokens synced from live semantic CSS tokens with safe fallbacks
  const bgTop = isDark
    ? readCssToken("--raw-night-750", "#1c2230")
    : readCssToken("--raw-paper-50", "#f7f8fb");
  const bgBottom = isDark
    ? readCssToken("--surface-elevated", "#121722")
    : readCssToken("--surface-subtle", "#ebeff5");
  const ink = readCssToken("--text-primary", isDark ? "#eef2fb" : "#111624");
  const muted = readCssToken("--text-muted", isDark ? "#9aa6be" : "#515b70");
  const hairline = readCssToken(
    "--border-default",
    isDark ? "rgba(220, 230, 250, 0.14)" : "rgba(17, 22, 36, 0.12)",
  );
  const cobalt = readCssToken("--accent-primary", "#2f4bff");
  const cobaltBright = isDark ? readCssToken("--accent-text", "#6b84ff") : cobalt;

  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, bgTop);
  bgGrad.addColorStop(1, bgBottom);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle brushed / archival micro-grain
  ctx.fillStyle = isDark ? "rgba(255, 255, 255, 0.018)" : "rgba(24, 34, 62, 0.018)";
  for (let y = 0; y < H; y += 3) {
    ctx.fillRect(0, y, W, 1);
  }

  // Subtle technical corner registration marks
  ctx.strokeStyle = hairline;
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 24, W - 48, H - 48);

  // Top header strip around the punched eyelet
  ctx.fillStyle = muted;
  ctx.font = "500 18px 'JetBrains Mono', monospace";
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillText("NEURAL LABS // ACCESS", 54, 72);
  ctx.textAlign = "right";
  ctx.fillText("CR80-PVC", W - 54, 72);

  // Divider below slot area
  ctx.strokeStyle = hairline;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(54, 152);
  ctx.lineTo(W - 54, 152);
  ctx.stroke();

  // Top-left rounded portrait frame
  const photoX = 54;
  const photoY = 186;
  const photoW = 320;
  const photoH = 398;
  const photoR = 22;

  ctx.save();
  drawRoundedRectPath(ctx, photoX, photoY, photoW, photoH, photoR);
  ctx.fillStyle = isDark ? "#0d111b" : "#dce3ee";
  ctx.fill();
  ctx.clip();

  if (portraitImg && portraitImg.complete && portraitImg.naturalWidth > 0) {
    const imgAspect = portraitImg.naturalWidth / portraitImg.naturalHeight;
    const boxAspect = photoW / photoH;
    let dw = photoW;
    let dh = photoH;
    let dx = photoX;
    let dy = photoY;
    if (imgAspect > boxAspect) {
      dw = photoH * imgAspect;
      dx = photoX - (dw - photoW) / 2;
    } else {
      dh = photoW / imgAspect;
      // Optical upper-third eye-line framing without clipping the top of the head
      dy = photoY - (dh - photoH) * 0.12;
    }
    ctx.filter = "grayscale(100%) contrast(1.14)";
    ctx.drawImage(portraitImg, dx, dy, dw, dh);
    ctx.filter = "none";
  }
  ctx.restore();

  // Portrait hairline border
  ctx.strokeStyle = isDark ? "rgba(238, 242, 251, 0.22)" : "rgba(17, 22, 36, 0.18)";
  ctx.lineWidth = 2.5;
  drawRoundedRectPath(ctx, photoX, photoY, photoW, photoH, photoR);
  ctx.stroke();

  // Right of portrait: status dot + metadata rows
  const metaX = 408;
  let metaY = 204;

  // Royal Cobalt status dot + STATUS: ACTIVE
  ctx.fillStyle = cobalt;
  ctx.beginPath();
  ctx.arc(metaX + 8, metaY, 7, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = cobaltBright;
  ctx.font = "600 18px 'JetBrains Mono', monospace";
  ctx.textAlign = "left";
  ctx.fillText("STATUS: ACTIVE", metaX + 26, metaY + 1);

  const specs: Array<[string, string]> = [
    ["BASE", "BHUBANESWAR, IN"],
    ["FOCUS", "AI SYSTEMS / ML"],
    ["CLEARANCE", "LEVEL 01 // R&D"],
  ];

  metaY += 66;
  for (const [label, value] of specs) {
    ctx.fillStyle = muted;
    ctx.font = "500 15px 'JetBrains Mono', monospace";
    ctx.fillText(label, metaX, metaY);

    ctx.fillStyle = ink;
    ctx.font = "600 20px 'Hanken Grotesk', system-ui, sans-serif";
    ctx.fillText(value, metaX, metaY + 28);

    ctx.strokeStyle = hairline;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(metaX, metaY + 52);
    ctx.lineTo(W - 54, metaY + 52);
    ctx.stroke();

    metaY += 86;
  }

  // Bold Swiss grotesque name block
  ctx.fillStyle = ink;
  ctx.font = "800 84px 'Bricolage Grotesque', 'Hanken Grotesk', system-ui, sans-serif";
  ctx.fillText("PRIYANSU", 54, 676);
  ctx.fillText("PATTANAIK", 54, 760);

  // Role + ID line
  ctx.fillStyle = cobaltBright;
  ctx.font = "600 25px 'JetBrains Mono', monospace";
  ctx.fillText("AI ENGINEER // R&D", 54, 824);

  ctx.fillStyle = muted;
  ctx.font = "500 20px 'JetBrains Mono', monospace";
  ctx.fillText("ID: PP-9402-ML", 54, 864);

  // Divider above barcode + EMV chip zone
  ctx.strokeStyle = hairline;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(54, 910);
  ctx.lineTo(W - 54, 910);
  ctx.stroke();

  // Crisp Code-128 style barcode on the left
  drawCode128Barcode(ctx, 54, 954, 420, 118, "PP-9402-ML-PRIYANSU", ink);
  ctx.fillStyle = muted;
  ctx.font = "500 16px 'JetBrains Mono', monospace";
  ctx.fillText("* PP-9402-ML *", 54, 1098);

  // Bottom serial footer
  ctx.strokeStyle = hairline;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(54, 1172);
  ctx.lineTo(W - 54, 1172);
  ctx.stroke();

  ctx.fillStyle = muted;
  ctx.font = "500 17px 'JetBrains Mono', monospace";
  ctx.textAlign = "left";
  ctx.fillText("SECURITY LEVEL 01 // NEURAL LABS", 54, 1216);
  ctx.textAlign = "right";
  ctx.fillStyle = ink;
  ctx.font = "600 18px 'JetBrains Mono', monospace";
  ctx.fillText("PP.2026", W - 54, 1216);
}

function drawBackCardCanvas(canvas: HTMLCanvasElement, theme: BadgeThemeMode) {
  const W = 810;
  const H = 1284;
  const ctx = canvas.getContext("2d")!;
  const isDark = theme === "dark";

  const bgTop = isDark
    ? readCssToken("--raw-night-750", "#1a202d")
    : readCssToken("--raw-paper-50", "#f4f6fa");
  const bgBottom = isDark
    ? readCssToken("--surface-elevated", "#111621")
    : readCssToken("--surface-subtle", "#e7ecf4");
  const ink = readCssToken("--text-primary", isDark ? "#eef2fb" : "#111624");
  const muted = readCssToken("--text-muted", isDark ? "#9aa6be" : "#515b70");
  const hairline = readCssToken(
    "--border-default",
    isDark ? "rgba(220, 230, 250, 0.14)" : "rgba(17, 22, 36, 0.12)",
  );
  const cobaltBright = isDark
    ? readCssToken("--accent-text", "#6b84ff")
    : readCssToken("--accent-primary", "#2f4bff");

  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, bgTop);
  bgGrad.addColorStop(1, bgBottom);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Vertical glossy magnetic stripe on the left edge
  const stripeGrad = ctx.createLinearGradient(44, 0, 128, 0);
  stripeGrad.addColorStop(0, "#101521");
  stripeGrad.addColorStop(0.45, "#1b2336");
  stripeGrad.addColorStop(1, "#0e131e");
  ctx.fillStyle = stripeGrad;
  ctx.fillRect(44, 0, 84, H);

  // Subtle sheen highlight on the magnetic stripe
  ctx.fillStyle = "rgba(142, 168, 255, 0.08)";
  ctx.fillRect(72, 0, 12, H);

  // Content area to the right of magnetic stripe
  const cx = 176;
  const cw = W - cx - 54;

  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillStyle = muted;
  ctx.font = "500 18px 'JetBrains Mono', monospace";
  ctx.fillText("ID // BACK", cx, 72);

  ctx.textAlign = "right";
  ctx.fillStyle = cobaltBright;
  ctx.fillText("ACTIVE", W - 54, 72);

  ctx.strokeStyle = hairline;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx, 152);
  ctx.lineTo(W - 54, 152);
  ctx.stroke();

  // Section heading
  ctx.textAlign = "left";
  ctx.fillStyle = cobaltBright;
  ctx.font = "600 20px 'JetBrains Mono', monospace";
  ctx.fillText("DIRECT CREDENTIALS", cx, 212);

  const rows: Array<[string, string]> = [
    ["EMAIL", profile.email],
    ["DOMAIN", profile.domain],
    ["GITHUB", "github.com/priyansupattanaik"],
    ["SPECIALTY", "Multi-Agent Systems & VideoRAG"],
    ["STACK", "Python · TypeScript · PyTorch · Next.js"],
  ];

  let ry = 286;
  for (const [key, val] of rows) {
    ctx.fillStyle = muted;
    ctx.font = "500 16px 'JetBrains Mono', monospace";
    ctx.fillText(key, cx, ry);

    ctx.fillStyle = ink;
    ctx.font = "500 22px 'Hanken Grotesk', system-ui, sans-serif";
    ctx.fillText(val, cx, ry + 32, cw);

    ctx.strokeStyle = hairline;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx, ry + 64);
    ctx.lineTo(W - 54, ry + 64);
    ctx.stroke();

    ry += 108;
  }

  // Authorized signature strip
  const sigY = 870;
  ctx.fillStyle = muted;
  ctx.font = "500 15px 'JetBrains Mono', monospace";
  ctx.fillText("AUTHORIZED SIGNATURE", cx, sigY);

  ctx.fillStyle = isDark ? "rgba(238, 242, 251, 0.08)" : "rgba(17, 22, 36, 0.05)";
  drawRoundedRectPath(ctx, cx, sigY + 24, cw, 92, 10);
  ctx.fill();
  ctx.strokeStyle = hairline;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Signature stroke
  ctx.save();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(cx + 28, sigY + 84);
  ctx.bezierCurveTo(cx + 66, sigY + 34, cx + 102, sigY + 96, cx + 148, sigY + 56);
  ctx.bezierCurveTo(cx + 186, sigY + 36, cx + 220, sigY + 88, cx + 296, sigY + 66);
  ctx.lineTo(cx + 390, sigY + 62);
  ctx.stroke();
  ctx.restore();

  // Solar-Sync coordinates
  ctx.fillStyle = muted;
  ctx.font = "500 16px 'JetBrains Mono', monospace";
  ctx.fillText("SOLAR-SYNC COORDINATES", cx, 1054);
  ctx.fillStyle = ink;
  ctx.font = "600 22px 'JetBrains Mono', monospace";
  ctx.fillText("20.296° N, 85.825° E", cx, 1090);

  // Footer
  ctx.strokeStyle = hairline;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx, 1172);
  ctx.lineTo(W - 54, 1172);
  ctx.stroke();

  ctx.fillStyle = muted;
  ctx.font = "500 16px 'JetBrains Mono', monospace";
  ctx.textAlign = "left";
  ctx.fillText("DOUBLE-CLICK TO FLIP", cx, 1216);
  ctx.textAlign = "right";
  ctx.fillText("PP-9402-ML", W - 54, 1216);
}

/**
 * Creates Front & Back 810x1284 high-DPI CanvasTextures for the CR80 card
 * and supports instant redraw on SolarSync theme changes.
 */
export function createCardTextures(initialTheme: BadgeThemeMode): CardTextureSet & {
  updateTheme: (theme: BadgeThemeMode) => void;
} {
  const frontCanvas = document.createElement("canvas");
  frontCanvas.width = 810;
  frontCanvas.height = 1284;

  const backCanvas = document.createElement("canvas");
  backCanvas.width = 810;
  backCanvas.height = 1284;

  let currentTheme = initialTheme;
  let portraitImg: HTMLImageElement | null = null;
  let disposed = false;

  drawFrontCardCanvas(frontCanvas, currentTheme, null);
  drawBackCardCanvas(backCanvas, currentTheme);

  const frontMap = new THREE.CanvasTexture(frontCanvas);
  frontMap.colorSpace = THREE.SRGBColorSpace;
  frontMap.anisotropy = 8;

  const backMap = new THREE.CanvasTexture(backCanvas);
  backMap.colorSpace = THREE.SRGBColorSpace;
  backMap.anisotropy = 8;

  const img = new Image();
  img.decoding = "async";
  img.src = profile.image;
  img.onload = () => {
    if (disposed) return;
    portraitImg = img;
    drawFrontCardCanvas(frontCanvas, currentTheme, portraitImg);
    frontMap.needsUpdate = true;
  };

  return {
    frontMap,
    backMap,
    updateTheme: (theme: BadgeThemeMode) => {
      if (theme === currentTheme || disposed) return;
      currentTheme = theme;
      drawFrontCardCanvas(frontCanvas, currentTheme, portraitImg);
      drawBackCardCanvas(backCanvas, currentTheme);
      frontMap.needsUpdate = true;
      backMap.needsUpdate = true;
    },
    dispose: () => {
      disposed = true;
      frontMap.dispose();
      backMap.dispose();
    },
  };
}

/**
 * Builds a high-contrast studio softbox + negative-fill HDRI via PMREMGenerator
 * so brushed-steel hardware and PVC clearcoat reflect realistic studio gradients.
 */
export function createStudioEnvironment(
  renderer: THREE.WebGLRenderer,
  theme: BadgeThemeMode,
): THREE.WebGLRenderTarget {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  const isDark = theme === "dark";
  envScene.background = new THREE.Color(isDark ? 0x0b101b : 0x161d2e);

  const createdGeos: THREE.BufferGeometry[] = [];
  const createdMats: THREE.Material[] = [];

  const addPanel = (
    w: number,
    h: number,
    colorHex: number,
    intensity: number,
    pos: [number, number, number],
    lookAt: [number, number, number] = [0, 0, 0],
  ) => {
    const geo = new THREE.PlaneGeometry(w, h);
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(colorHex).multiplyScalar(intensity),
      side: THREE.DoubleSide,
    });
    createdGeos.push(geo);
    createdMats.push(mat);

    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.lookAt(lookAt[0], lookAt[1], lookAt[2]);
    envScene.add(mesh);
  };

  // Tall left-front softbox
  addPanel(5.5, 11, 0xf8faff, isDark ? 3.2 : 3.6, [-6.5, 1.5, 5.5]);
  // Razor-crisp right specular rim strip
  addPanel(1.3, 12, 0xffffff, isDark ? 4.4 : 4.8, [7.2, 0.8, 2.8]);
  // Overhead diffuser
  addPanel(8.5, 5.5, 0xeef3ff, isDark ? 2.4 : 2.9, [0, 8.2, 1.5]);
  // Subtle cobalt lower bounce
  addPanel(9, 4.5, 0x2944ec, isDark ? 1.35 : 1.15, [0, -7.2, 3.2]);
  // Dark negative-fill cards (#0f1522) for crisp metallic contrast
  addPanel(10, 12, 0x0f1522, 1.0, [0, 0, -7.5]);
  addPanel(5, 10, 0x0f1522, 1.0, [-7.5, -1, -2.5]);
  addPanel(5, 10, 0x0f1522, 1.0, [7.5, -1, -3.0]);

  const renderTarget = pmrem.fromScene(envScene, 0.04);

  for (const g of createdGeos) g.dispose();
  for (const m of createdMats) m.dispose();
  pmrem.dispose();

  return renderTarget;
}
