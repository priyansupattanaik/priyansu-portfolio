"use client";

import * as THREE from "three";
import { profile } from "@/content/profile";

export type BadgeTheme = "dark" | "light";

export type BadgeTextureSet = {
  frontMap: THREE.CanvasTexture;
  backMap: THREE.CanvasTexture;
  backRoughnessMap: THREE.CanvasTexture;
  strapMap: THREE.CanvasTexture;
  strapBumpMap: THREE.CanvasTexture;
  dispose: () => void;
};

const CARD_W = 1024;
const CARD_H = 1536;
const MASK_W = 512;
const MASK_H = 768;
const STRAP_W = 256;
const STRAP_H = 1024;

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawSlotCutout(ctx: CanvasRenderingContext2D, w: number, bg: string, border: string) {
  const slotW = 164;
  const slotH = 34;
  const slotX = (w - slotW) / 2;
  const slotY = 58;
  roundRectPath(ctx, slotX, slotY, slotW, slotH, slotH / 2);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = border;
  ctx.stroke();
}

function drawFrontCanvas(
  canvas: HTMLCanvasElement,
  theme: BadgeTheme,
  portrait: HTMLImageElement | null,
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const isDark = theme === "dark";
  const cardBg = isDark ? "#121722" : "#ffffff";
  const ink = isDark ? "#f7f9fc" : "#0c1018";
  const secondary = isDark ? "#9aa7bd" : "#475569";
  const frameBg = isDark ? "#0b0e14" : "#e6ebf2";
  const border = isDark ? "rgba(247, 249, 252, 0.14)" : "rgba(12, 16, 24, 0.12)";

  ctx.clearRect(0, 0, CARD_W, CARD_H);
  ctx.fillStyle = cardBg;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // Top Royal Cobalt accent strip
  ctx.fillStyle = "#2f4bff";
  ctx.fillRect(0, 0, CARD_W, 132);

  // Subtle top bevel highlight
  ctx.fillStyle = isDark ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.35)";
  ctx.fillRect(0, 0, CARD_W, 4);

  drawSlotCutout(ctx, CARD_W, frameBg, "rgba(12, 16, 24, 0.28)");

  // Portrait frame
  const photoX = 76;
  const photoY = 176;
  const photoW = CARD_W - 152;
  const photoH = 856;
  const photoR = 36;

  ctx.save();
  roundRectPath(ctx, photoX, photoY, photoW, photoH, photoR);
  ctx.clip();
  ctx.fillStyle = frameBg;
  ctx.fillRect(photoX, photoY, photoW, photoH);

  if (portrait && portrait.complete && portrait.naturalWidth > 0) {
    const imgRatio = portrait.naturalWidth / portrait.naturalHeight;
    const boxRatio = photoW / photoH;
    let drawW = photoW;
    let drawH = photoH;
    let drawX = photoX;
    let drawY = photoY;

    if (imgRatio > boxRatio) {
      drawW = photoH * imgRatio;
      drawX = photoX - (drawW - photoW) / 2;
    } else {
      drawH = photoW / imgRatio;
      drawY = photoY - (drawH - photoH) * 0.18;
    }
    ctx.drawImage(portrait, drawX, drawY, drawW, drawH);
  }
  ctx.restore();

  roundRectPath(ctx, photoX, photoY, photoW, photoH, photoR);
  ctx.lineWidth = 3;
  ctx.strokeStyle = border;
  ctx.stroke();

  // Name
  ctx.fillStyle = ink;
  ctx.font = '800 58px "Bricolage Grotesque", "Hanken Grotesk", sans-serif';
  ctx.textBaseline = "top";
  ctx.fillText(profile.name.toUpperCase(), 76, 1084);

  // Role subtitle
  ctx.fillStyle = secondary;
  ctx.font = '600 36px "Hanken Grotesk", sans-serif';
  ctx.fillText(profile.title, 76, 1166);

  // Deterministic barcode matching Barcode.tsx
  const barWidths = [6, 12, 18, 24];
  const chars = [...profile.name.replaceAll(" ", "")];
  let bx = 76;
  const by = 1272;
  const bh = 126;
  ctx.fillStyle = ink;
  for (const ch of chars) {
    const bw = barWidths[ch.charCodeAt(0) % barWidths.length];
    if (bx + bw > CARD_W - 76) break;
    ctx.fillRect(bx, by, bw, bh);
    bx += bw + 12;
  }

  // Subtle cobalt micro-tag on right of barcode
  ctx.fillStyle = "#2f4bff";
  ctx.font = '700 24px "JetBrains Mono", monospace';
  ctx.textAlign = "right";
  ctx.fillText("ID // 01", CARD_W - 76, 1368);
  ctx.textAlign = "left";
}

function drawBackCanvas(canvas: HTMLCanvasElement, theme: BadgeTheme) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const isDark = theme === "dark";
  const cardBg = isDark ? "#121722" : "#ffffff";
  const ink = isDark ? "#f7f9fc" : "#0c1018";
  const secondary = isDark ? "#a4b1c6" : "#475569";
  const tertiary = isDark ? "#73829a" : "#64748b";
  const frameBg = isDark ? "#0b0e14" : "#e6ebf2";
  const divider = isDark ? "rgba(247, 249, 252, 0.1)" : "rgba(12, 16, 24, 0.1)";

  ctx.clearRect(0, 0, CARD_W, CARD_H);
  ctx.fillStyle = cardBg;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // Top cobalt strip + slot
  ctx.fillStyle = "#2f4bff";
  ctx.fillRect(0, 0, CARD_W, 132);
  drawSlotCutout(ctx, CARD_W, frameBg, "rgba(12, 16, 24, 0.28)");

  // Matte black magnetic stripe
  const magGrad = ctx.createLinearGradient(0, 178, 0, 304);
  magGrad.addColorStop(0, "#1b2130");
  magGrad.addColorStop(0.5, "#0d111a");
  magGrad.addColorStop(1, "#161c29");
  ctx.fillStyle = magGrad;
  ctx.fillRect(0, 178, CARD_W, 126);

  // Header row: ID // BACK + Mint status dot
  ctx.fillStyle = secondary;
  ctx.font = '700 30px "JetBrains Mono", monospace';
  ctx.textBaseline = "middle";
  ctx.fillText("ID // BACK", 76, 396);

  ctx.beginPath();
  ctx.arc(CARD_W - 92, 396, 16, 0, Math.PI * 2);
  ctx.fillStyle = "#9ff0d2";
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = isDark ? "rgba(255,255,255,0.2)" : "rgba(12,16,24,0.2)";
  ctx.stroke();

  // Key-value metadata rows
  const rows: Array<[string, string]> = [
    ["ROLE", profile.title],
    ["STATUS", profile.availability],
    ["SITE", profile.domain],
    ["EMAIL", profile.email],
  ];

  let ry = 486;
  ctx.textBaseline = "top";
  for (const [label, value] of rows) {
    ctx.fillStyle = divider;
    ctx.fillRect(76, ry - 26, CARD_W - 152, 2);

    ctx.fillStyle = tertiary;
    ctx.font = '700 24px "JetBrains Mono", monospace';
    ctx.fillText(label, 76, ry + 6);

    ctx.fillStyle = ink;
    ctx.font = '600 31px "Hanken Grotesk", sans-serif';
    ctx.fillText(value, 246, ry);
    ry += 146;
  }

  // Holographic security patch (matches roughness mask)
  const holoX = 76;
  const holoY = 1236;
  const holoW = 240;
  const holoH = 148;
  const holoGrad = ctx.createLinearGradient(holoX, holoY, holoX + holoW, holoY + holoH);
  holoGrad.addColorStop(0, isDark ? "#233252" : "#dbe6ff");
  holoGrad.addColorStop(0.5, isDark ? "#2f4bff" : "#9ec0ff");
  holoGrad.addColorStop(1, isDark ? "#295f56" : "#9ff0d2");
  roundRectPath(ctx, holoX, holoY, holoW, holoH, 20);
  ctx.fillStyle = holoGrad;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = isDark ? "rgba(159, 240, 210, 0.45)" : "rgba(47, 75, 255, 0.35)";
  ctx.stroke();

  ctx.fillStyle = isDark ? "#f7f9fc" : "#0c1018";
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.fillText("VERIFIED", holoX + 26, holoY + 46);
  ctx.fillStyle = isDark ? "#9ff0d2" : "#1e36cc";
  ctx.fillText("AI // 2026", holoX + 26, holoY + 84);

  // Bottom micro-hint
  ctx.fillStyle = tertiary;
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.textAlign = "right";
  ctx.fillText("DOUBLE-CLICK OR ENTER TO FLIP", CARD_W - 76, 1348);
  ctx.textAlign = "left";
}

function createBackRoughnessCanvas(): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = MASK_W;
  canvas.height = MASK_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  // Matte card body (~0.42 roughness -> 107/255)
  ctx.fillStyle = "rgb(107, 107, 107)";
  ctx.fillRect(0, 0, MASK_W, MASK_H);

  // Glossy magnetic stripe (~0.14 roughness)
  ctx.fillStyle = "rgb(36, 36, 36)";
  ctx.fillRect(0, 89, MASK_W, 63);

  // Glossy hologram security patch (~0.08 roughness -> 20/255)
  roundRectPath(ctx, 38, 618, 120, 74, 10);
  ctx.fillStyle = "rgb(20, 20, 20)";
  ctx.fill();

  return canvas;
}

function createStrapCanvases(): { color: HTMLCanvasElement; bump: HTMLCanvasElement } {
  const color = document.createElement("canvas");
  color.width = STRAP_W;
  color.height = STRAP_H;
  const cCtx = color.getContext("2d");

  const bump = document.createElement("canvas");
  bump.width = STRAP_W;
  bump.height = STRAP_H;
  const bCtx = bump.getContext("2d");

  if (cCtx && bCtx) {
    // Base Royal Cobalt fabric
    cCtx.fillStyle = "#2f4bff";
    cCtx.fillRect(0, 0, STRAP_W, STRAP_H);

    bCtx.fillStyle = "rgb(128, 128, 128)";
    bCtx.fillRect(0, 0, STRAP_W, STRAP_H);

    // Herringbone / twill weave ribs
    const step = 16;
    for (let y = -STRAP_W; y < STRAP_H + STRAP_W; y += step) {
      cCtx.strokeStyle = "rgba(255, 255, 255, 0.085)";
      cCtx.lineWidth = 6;
      cCtx.beginPath();
      cCtx.moveTo(0, y);
      cCtx.lineTo(STRAP_W / 2, y + STRAP_W / 2);
      cCtx.lineTo(STRAP_W, y);
      cCtx.stroke();

      cCtx.strokeStyle = "rgba(8, 14, 48, 0.16)";
      cCtx.lineWidth = 4;
      cCtx.beginPath();
      cCtx.moveTo(0, y + 8);
      cCtx.lineTo(STRAP_W / 2, y + 8 + STRAP_W / 2);
      cCtx.lineTo(STRAP_W, y + 8);
      cCtx.stroke();

      bCtx.strokeStyle = "rgb(205, 205, 205)";
      bCtx.lineWidth = 6;
      bCtx.beginPath();
      bCtx.moveTo(0, y);
      bCtx.lineTo(STRAP_W / 2, y + STRAP_W / 2);
      bCtx.lineTo(STRAP_W, y);
      bCtx.stroke();
    }

    // Stitched selvedge edges
    cCtx.fillStyle = "#1d33c8";
    cCtx.fillRect(0, 0, 14, STRAP_H);
    cCtx.fillRect(STRAP_W - 14, 0, 14, STRAP_H);

    cCtx.strokeStyle = "rgba(247, 249, 252, 0.35)";
    cCtx.lineWidth = 2;
    cCtx.setLineDash([12, 10]);
    cCtx.beginPath();
    cCtx.moveTo(18, 0);
    cCtx.lineTo(18, STRAP_H);
    cCtx.moveTo(STRAP_W - 18, 0);
    cCtx.lineTo(STRAP_W - 18, STRAP_H);
    cCtx.stroke();
  }

  return { color, bump };
}

function configureColorTexture(tex: THREE.CanvasTexture): THREE.CanvasTexture {
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export function createBadgeTextures(initialTheme: BadgeTheme): BadgeTextureSet {
  const frontCanvas = document.createElement("canvas");
  frontCanvas.width = CARD_W;
  frontCanvas.height = CARD_H;

  const backCanvas = document.createElement("canvas");
  backCanvas.width = CARD_W;
  backCanvas.height = CARD_H;

  let currentTheme = initialTheme;
  const portrait = new Image();
  portrait.decoding = "async";

  drawFrontCanvas(frontCanvas, currentTheme, null);
  drawBackCanvas(backCanvas, currentTheme);

  const frontMap = configureColorTexture(new THREE.CanvasTexture(frontCanvas));
  const backMap = configureColorTexture(new THREE.CanvasTexture(backCanvas));

  portrait.onload = () => {
    drawFrontCanvas(frontCanvas, currentTheme, portrait);
    frontMap.needsUpdate = true;
  };
  portrait.src = profile.image;

  const backRoughnessMap = new THREE.CanvasTexture(createBackRoughnessCanvas());
  backRoughnessMap.anisotropy = 4;
  backRoughnessMap.needsUpdate = true;

  const { color: strapColorCanvas, bump: strapBumpCanvas } = createStrapCanvases();
  const strapMap = configureColorTexture(new THREE.CanvasTexture(strapColorCanvas));
  strapMap.wrapS = THREE.RepeatWrapping;
  strapMap.wrapT = THREE.RepeatWrapping;
  strapMap.repeat.set(1, 6);

  const strapBumpMap = new THREE.CanvasTexture(strapBumpCanvas);
  strapBumpMap.wrapS = THREE.RepeatWrapping;
  strapBumpMap.wrapT = THREE.RepeatWrapping;
  strapBumpMap.repeat.set(1, 6);
  strapBumpMap.anisotropy = 4;
  strapBumpMap.needsUpdate = true;

  // Watch theme changes on <html> so Dark/Light mode parity updates textures live
  const observer = new MutationObserver(() => {
    const nextTheme: BadgeTheme =
      document.documentElement.dataset.theme === "light" ? "light" : "dark";
    if (nextTheme === currentTheme) return;
    currentTheme = nextTheme;
    drawFrontCanvas(frontCanvas, currentTheme, portrait);
    drawBackCanvas(backCanvas, currentTheme);
    frontMap.needsUpdate = true;
    backMap.needsUpdate = true;
  });
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });

  return {
    frontMap,
    backMap,
    backRoughnessMap,
    strapMap,
    strapBumpMap,
    dispose: () => {
      observer.disconnect();
      frontMap.dispose();
      backMap.dispose();
      backRoughnessMap.dispose();
      strapMap.dispose();
      strapBumpMap.dispose();
    },
  };
}
