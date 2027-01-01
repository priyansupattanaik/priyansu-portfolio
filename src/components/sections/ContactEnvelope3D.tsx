"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

type Props = {
  onFallback?: () => void;
};

const ENV_W = 2.95;
const ENV_H = 1.98;
const CORNER_R = 0.16;

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/** Rounded rectangle Shape centered at (0, 0). */
function createRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const hw = w / 2;
  const hh = h / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return shape;
}

/** Front pocket Shape with V-notch opening at the top edge. */
function createFrontPocketShape(w: number, h: number, r: number): THREE.Shape {
  const hw = w / 2;
  const hh = h / 2;
  const notchY = 0.14;
  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r * 0.55);
  shape.quadraticCurveTo(hw - 0.04, hh - 0.02, hw - 0.14, hh - 0.08);
  shape.lineTo(0.08, notchY);
  shape.quadraticCurveTo(0, notchY - 0.05, -0.08, notchY);
  shape.lineTo(-hw + 0.14, hh - 0.08);
  shape.quadraticCurveTo(-hw + 0.04, hh - 0.02, -hw, hh - r * 0.55);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return shape;
}

/** Hinged triangular flap Shape in pivot space (hinge at y = 0, apex pointing -Y). */
function createFlapShape(w: number, drop: number): THREE.Shape {
  const hw = w / 2 - 0.02;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, 0);
  shape.lineTo(hw, 0);
  shape.quadraticCurveTo(hw - 0.02, -0.06, hw - 0.14, -0.14);
  shape.lineTo(0.11, -drop + 0.07);
  shape.quadraticCurveTo(0, -drop, -0.11, -drop + 0.07);
  shape.lineTo(-hw + 0.14, -0.14);
  shape.quadraticCurveTo(-hw + 0.02, -0.06, -hw, 0);
  return shape;
}

/** Procedural 512x512 archival cotton-fiber bump texture. */
function createCottonBumpTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, size, size);
    const img = ctx.getImageData(0, 0, size, size);
    const data = img.data;
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < data.length; i += 4) {
      const grain = 128 + (rand() - 0.5) * 34;
      data[i] = grain;
      data[i + 1] = grain;
      data[i + 2] = grain;
      data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    ctx.strokeStyle = "rgba(255,255,255,0.06)";
    ctx.lineWidth = 0.8;
    for (let i = 0; i < 420; i += 1) {
      const x = rand() * size;
      const y = rand() * size;
      const a = rand() * Math.PI * 2;
      const len = 6 + rand() * 14;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

/** Procedural embossed PP wax seal bump texture. */
function createSealBumpTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#505050";
    ctx.fillRect(0, 0, size, size);

    const grad = ctx.createRadialGradient(128, 128, 18, 128, 128, 120);
    grad.addColorStop(0, "#888888");
    grad.addColorStop(0.72, "#787878");
    grad.addColorStop(0.86, "#d8d8d8");
    grad.addColorStop(1, "#404040");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(128, 128, 120, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#d0d0d0";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(128, 128, 92, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#f2f2f2";
    ctx.font = "800 74px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("PP", 128, 132);
  }
  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

/** High-DPI letterhead card texture, adapting to Solar Light/Dark theme. */
function readCssToken(name: string, fallback: string): string {
  if (typeof window === "undefined") return fallback;
  const val = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return val || fallback;
}

function createLetterheadTexture(dark: boolean): THREE.CanvasTexture {
  const w = 1024;
  const h = 680;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const surface = dark
      ? readCssToken("--raw-night-750", "#192235")
      : readCssToken("--raw-paper-50", "#fbfcff");
    const ink = readCssToken("--text-primary", dark ? "#f7f9fc" : "#0f172a");
    const muted = readCssToken(
      "--text-secondary",
      dark ? "rgba(226, 236, 255, 0.72)" : "rgba(15, 23, 42, 0.62)",
    );
    const borderStrong = readCssToken(
      "--border-strong",
      dark ? "rgba(226, 236, 255, 0.28)" : "rgba(15, 23, 42, 0.14)",
    );
    const borderSubtle = readCssToken(
      "--border-subtle",
      dark ? "rgba(226, 236, 255, 0.14)" : "rgba(15, 23, 42, 0.1)",
    );
    const cobalt = readCssToken("--accent-primary", "#2f4bff");
    const accentText = dark ? readCssToken("--accent-text", "#93b0ff") : cobalt;

    ctx.fillStyle = surface;
    ctx.fillRect(0, 0, w, h);

    // Crisp outer rim stroke
    ctx.strokeStyle = borderStrong;
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, w - 4, h - 4);

    // Subtle hairline border
    ctx.strokeStyle = borderSubtle;
    ctx.lineWidth = 3;
    ctx.strokeRect(26, 26, w - 52, h - 52);

    // Top-left PP monogram badge
    ctx.fillStyle = cobalt;
    ctx.beginPath();
    ctx.roundRect(68, 66, 84, 84, 18);
    ctx.fill();

    ctx.fillStyle = readCssToken("--text-on-accent", "#ffffff");
    ctx.font = "800 36px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("PP", 110, 110);

    // Eyebrow + mint status dot
    ctx.fillStyle = "#2dd4bf";
    ctx.beginPath();
    ctx.arc(188, 86, 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = muted;
    ctx.font = "600 22px ui-monospace, SFMono-Regular, monospace";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText("AI ENGINEER \u00b7 DIRECT NOTE", 208, 87);

    // Name
    ctx.fillStyle = ink;
    ctx.font = "800 44px system-ui, -apple-system, sans-serif";
    ctx.fillText("Priyansu Pattanaik", 180, 134);

    // Subtle note lines
    ctx.strokeStyle = borderSubtle;
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i += 1) {
      const y = 260 + i * 68;
      ctx.beginPath();
      ctx.moveTo(68, y);
      ctx.lineTo(w - 68, y);
      ctx.stroke();
    }

    // Email footer
    ctx.fillStyle = accentText;
    ctx.font = "600 27px ui-monospace, SFMono-Regular, monospace";
    ctx.fillText("priyansupattanaikwork@gmail.com", 68, 578);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Soft radial contact shadow texture. */
function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
    grad.addColorStop(0, "rgba(11, 20, 44, 0.42)");
    grad.addColorStop(0.5, "rgba(11, 20, 44, 0.18)");
    grad.addColorStop(1, "rgba(11, 20, 44, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  return new THREE.CanvasTexture(canvas);
}

/** Build procedural studio softbox HDRI environment via PMREMGenerator. */
function buildStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.WebGLRenderTarget {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x0b1224);

  const panels: Array<{
    pos: [number, number, number];
    rot: [number, number, number];
    size: [number, number];
    color: number;
  }> = [
    // Focused overhead strip
    { pos: [0, 6.5, 0], rot: [Math.PI / 2, 0, 0], size: [10, 2.8], color: 0xffffff },
    // Warm-white key left-front
    { pos: [-5.5, 2.2, 4.5], rot: [0, Math.PI / 3, 0], size: [6.5, 5.5], color: 0xfff5e4 },
    // Deep cobalt bounce right
    { pos: [5.8, -0.5, 3.2], rot: [0, -Math.PI / 2.6, 0], size: [6.0, 5.0], color: 0x2f4bff },
    // Crisp rear rim
    { pos: [0, 2.8, -6.2], rot: [0, 0, 0], size: [11, 4.0], color: 0x9ec0ff },
  ];

  const disposables: Array<{ geo: THREE.BufferGeometry; mat: THREE.Material }> = [];
  for (const p of panels) {
    const geo = new THREE.PlaneGeometry(p.size[0], p.size[1]);
    const mat = new THREE.MeshBasicMaterial({ color: p.color, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...p.pos);
    mesh.rotation.set(...p.rot);
    envScene.add(mesh);
    disposables.push({ geo, mat });
  }

  const rt = pmrem.fromScene(envScene, 0.04);
  for (const d of disposables) {
    d.geo.dispose();
    d.mat.dispose();
  }
  pmrem.dispose();
  return rt;
}

export function ContactEnvelope3D({ onFallback }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "default" });
    } catch {
      onFallback?.();
      return;
    }

    const gl = renderer.getContext();
    if (!gl) {
      renderer.dispose();
      onFallback?.();
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.94;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.domElement.className = "contact-envelope-canvas";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const envRT = buildStudioEnvironment(renderer);
    scene.environment = envRT.texture;

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 30);
    camera.position.set(0, 0.12, 6.2);
    camera.lookAt(0, 0.05, 0);

    // Lighting rig
    const keyLight = new THREE.DirectionalLight(0xfffaf2, 2.3);
    keyLight.position.set(-3.2, 4.4, 4.6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -3.2;
    keyLight.shadow.camera.right = 3.2;
    keyLight.shadow.camera.top = 3.2;
    keyLight.shadow.camera.bottom = -3.2;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 14;
    keyLight.shadow.normalBias = 0.02;
    keyLight.shadow.bias = -0.0001;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x7ca2ff, 1.45);
    rimLight.position.set(3.4, 2.8, -3.6);
    scene.add(rimLight);

    const underBounce = new THREE.DirectionalLight(0x2f4bff, 0.65);
    underBounce.position.set(0.6, -3.5, 2.0);
    scene.add(underBounce);

    const fillHemi = new THREE.HemisphereLight(0xf4f7ff, 0x16245c, 0.45);
    scene.add(fillHemi);

    // Textures & Materials
    const cottonBump = createCottonBumpTexture();
    const sealBump = createSealBumpTexture();
    let isDark = document.documentElement.dataset.theme === "dark";
    let cardTex = createLetterheadTexture(isDark);
    const shadowTex = createContactShadowTexture();

    const bodyMat = new THREE.MeshPhysicalMaterial({
      color: 0xdce2f0,
      roughness: 0.74,
      metalness: 0.0,
      clearcoat: 0.08,
      clearcoatRoughness: 0.65,
      bumpMap: cottonBump,
      bumpScale: 0.007,
    });

    const flapMat = new THREE.MeshPhysicalMaterial({
      color: 0xeef2fb,
      roughness: 0.72,
      metalness: 0.0,
      clearcoat: 0.1,
      clearcoatRoughness: 0.6,
      bumpMap: cottonBump,
      bumpScale: 0.007,
    });

    const liningMat = new THREE.MeshPhysicalMaterial({
      color: 0x16245c,
      roughness: 0.48,
      metalness: 0.05,
      sheen: 0.65,
      sheenColor: new THREE.Color(0x4d6bff),
      sheenRoughness: 0.45,
    });

    const cardEdgeMat = new THREE.MeshStandardMaterial({
      color: isDark ? 0x1d2536 : 0xf4f7fc,
      roughness: 0.6,
    });
    const cardFrontMat = new THREE.MeshStandardMaterial({
      map: cardTex,
      roughness: 0.45,
      metalness: 0.02,
    });

    const sealWaxMat = new THREE.MeshPhysicalMaterial({
      color: 0x2dd4bf,
      roughness: 0.18,
      metalness: 0.06,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      bumpMap: sealBump,
      bumpScale: 0.018,
    });

    const sealRingMat = new THREE.MeshPhysicalMaterial({
      color: 0x2f4bff,
      roughness: 0.22,
      metalness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
    });

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // 1. Back wall (extruded at z = -0.056)
    const backShape = createRoundedRectShape(ENV_W, ENV_H, CORNER_R);
    const backGeo = new THREE.ExtrudeGeometry(backShape, {
      depth: 0.028,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.006,
      bevelSegments: 2,
    });
    const backMesh = new THREE.Mesh(backGeo, bodyMat);
    backMesh.position.z = -0.056;
    backMesh.castShadow = true;
    backMesh.receiveShadow = true;
    rootGroup.add(backMesh);

    // Inner royal-navy silk lining (z = -0.033)
    const liningGeo = new THREE.PlaneGeometry(ENV_W - 0.16, ENV_H - 0.16);
    const liningMesh = new THREE.Mesh(liningGeo, liningMat);
    liningMesh.position.z = -0.02;
    liningMesh.receiveShadow = true;
    rootGroup.add(liningMesh);

    // Flush left, right, and bottom gusset walls (depth: 0.126)
    const gussetMat = bodyMat;
    const sideGussetGeo = new THREE.BoxGeometry(0.034, ENV_H - CORNER_R * 1.4, 0.126);
    const leftGusset = new THREE.Mesh(sideGussetGeo, gussetMat);
    leftGusset.position.set(-ENV_W / 2 + 0.017, 0, -0.003);
    leftGusset.castShadow = true;
    leftGusset.receiveShadow = true;
    rootGroup.add(leftGusset);

    const rightGusset = new THREE.Mesh(sideGussetGeo, gussetMat);
    rightGusset.position.set(ENV_W / 2 - 0.017, 0, -0.003);
    rightGusset.castShadow = true;
    rightGusset.receiveShadow = true;
    rootGroup.add(rightGusset);

    const bottomGussetGeo = new THREE.BoxGeometry(ENV_W - CORNER_R * 1.4, 0.034, 0.126);
    const bottomGusset = new THREE.Mesh(bottomGussetGeo, gussetMat);
    bottomGusset.position.set(0, -ENV_H / 2 + 0.017, -0.003);
    bottomGusset.castShadow = true;
    bottomGusset.receiveShadow = true;
    rootGroup.add(bottomGusset);

    // 2. Sliding 3D letterhead card
    const cardW = ENV_W - 0.36;
    const cardH = ENV_H - 0.28;
    const cardGeo = new THREE.BoxGeometry(cardW, cardH, 0.022);
    const cardMesh = new THREE.Mesh(cardGeo, [
      cardEdgeMat,
      cardEdgeMat,
      cardEdgeMat,
      cardEdgeMat,
      cardFrontMat,
      cardEdgeMat,
    ]);
    cardMesh.position.set(0, -0.06, 0.002);
    cardMesh.castShadow = true;
    cardMesh.receiveShadow = true;
    rootGroup.add(cardMesh);

    // 3. Front V-notch pocket (z = +0.036)
    const pocketShape = createFrontPocketShape(ENV_W, ENV_H, CORNER_R);
    const pocketGeo = new THREE.ExtrudeGeometry(pocketShape, {
      depth: 0.028,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.006,
      bevelSegments: 2,
    });
    const pocketMesh = new THREE.Mesh(pocketGeo, bodyMat);
    pocketMesh.position.z = 0.036;
    pocketMesh.castShadow = true;
    pocketMesh.receiveShadow = true;
    rootGroup.add(pocketMesh);

    // Sculpted diagonal fold ridges on front face
    const ridgeGeo = new THREE.CylinderGeometry(0.009, 0.009, 1.35, 8);
    const leftRidge = new THREE.Mesh(ridgeGeo, bodyMat);
    leftRidge.position.set(-0.76, -0.34, 0.068);
    leftRidge.rotation.z = -0.84;
    rootGroup.add(leftRidge);

    const rightRidge = new THREE.Mesh(ridgeGeo, bodyMat);
    rightRidge.position.set(0.76, -0.34, 0.068);
    rightRidge.rotation.z = 0.84;
    rootGroup.add(rightRidge);

    // 4. Hermetically sealed top fold spine
    const spineGeo = new THREE.CylinderGeometry(0.068, 0.068, ENV_W - CORNER_R * 1.4, 16);
    spineGeo.rotateZ(Math.PI / 2);
    const spineMesh = new THREE.Mesh(spineGeo, flapMat);
    spineMesh.scale.set(1, 0.45, 1);
    spineMesh.position.set(0, ENV_H / 2 - 0.006, 0.014);
    rootGroup.add(spineMesh);

    // 5. Hinged flap & wax seal
    const flapPivot = new THREE.Group();
    flapPivot.position.set(0, ENV_H / 2, 0.084);
    rootGroup.add(flapPivot);

    const flapDrop = 1.06;
    const flapShape = createFlapShape(ENV_W, flapDrop);
    const flapGeo = new THREE.ExtrudeGeometry(flapShape, {
      depth: 0.02,
      bevelEnabled: true,
      bevelThickness: 0.007,
      bevelSize: 0.005,
      bevelSegments: 2,
    });
    flapGeo.translate(0, 0, -0.01);
    const flapMesh = new THREE.Mesh(flapGeo, flapMat);
    flapMesh.castShadow = true;
    flapMesh.receiveShadow = true;
    flapPivot.add(flapMesh);

    // Royal-navy silk inner lining triangle on -Z underside of flap
    const flapLiningShape = createFlapShape(ENV_W - 0.24, flapDrop - 0.12);
    const flapLiningGeo = new THREE.ShapeGeometry(flapLiningShape);
    const flapLiningMesh = new THREE.Mesh(flapLiningGeo, liningMat);
    flapLiningMesh.position.set(0, -0.04, -0.019);
    flapLiningMesh.rotation.y = Math.PI;
    flapPivot.add(flapLiningMesh);

    // Sculpted 3D emerald-mint + cobalt wax seal on flap apex
    const sealGroup = new THREE.Group();
    sealGroup.position.set(0, -flapDrop + 0.16, 0.024);
    flapPivot.add(sealGroup);

    const sealOuterGeo = new THREE.CylinderGeometry(0.185, 0.205, 0.036, 28);
    sealOuterGeo.rotateX(Math.PI / 2);
    const sealOuter = new THREE.Mesh(sealOuterGeo, sealWaxMat);
    sealOuter.castShadow = true;
    sealGroup.add(sealOuter);

    const sealRingGeo = new THREE.TorusGeometry(0.155, 0.014, 12, 32);
    const sealRing = new THREE.Mesh(sealRingGeo, sealRingMat);
    sealRing.position.z = 0.017;
    sealGroup.add(sealRing);

    // 6. Soft floating contact shadow underneath
    const shadowGeo = new THREE.PlaneGeometry(3.6, 1.35);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.7,
    });
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.set(0, -1.36, 0);
    scene.add(shadowMesh);

    // 7. 36-point additive 3D spark burst for send action
    const SPARK_COUNT = 36;
    const sparkPositions = new Float32Array(SPARK_COUNT * 3);
    const sparkVelocities: Array<{ x: number; y: number; z: number }> = [];
    for (let i = 0; i < SPARK_COUNT; i += 1) {
      const angle = (i / SPARK_COUNT) * Math.PI * 2 + (i % 3) * 0.25;
      const speed = 1.4 + (i % 5) * 0.42;
      sparkVelocities.push({
        x: Math.cos(angle) * speed,
        y: Math.sin(angle) * speed * 0.7 + 0.65,
        z: ((i % 4) - 1.5) * 0.45,
      });
    }
    const sparkGeo = new THREE.BufferGeometry();
    sparkGeo.setAttribute("position", new THREE.BufferAttribute(sparkPositions, 3));
    const sparkMat = new THREE.PointsMaterial({
      color: 0x7ca2ff,
      size: 0.085,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sparks = new THREE.Points(sparkGeo, sparkMat);
    sparks.visible = false;
    rootGroup.add(sparks);

    // Resize handling
    function resize() {
      if (!host) return;
      const w = Math.max(1, host.clientWidth);
      const h = Math.max(1, host.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    }
    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);

    // Theme observer for letterhead texture
    const themeObserver = new MutationObserver(() => {
      const nextDark = document.documentElement.dataset.theme === "dark";
      if (nextDark === isDark) return;
      isDark = nextDark;
      const nextTex = createLetterheadTexture(isDark);
      cardFrontMat.map = nextTex;
      cardFrontMat.needsUpdate = true;
      cardTex.dispose();
      cardTex = nextTex;
      cardEdgeMat.color.setHex(isDark ? 0x1d2536 : 0xf4f7fc);
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    // Interaction & animation state
    let seq = 0;
    let targetSeq = 0;
    let toggledOpen = false;
    let sendTimer = 0;
    let sparkAge = 0;
    let dragging = false;
    let dragMoved = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let dragRotX = 0;
    let dragRotY = 0;
    let hoverTiltX = 0;
    let hoverTiltY = 0;
    let currentRotX = 0.06;
    let currentRotY = -0.14;
    let floatPhase = 0;

    let intersecting = false;
    let frameId = 0;
    let lastNow = 0;
    let disposed = false;

    const contactCard = host.closest<HTMLElement>(".contact-card");
    const contactSection = host.closest<HTMLElement>("#contact");

    function onCardEnter() {
      if (!dragging && sendTimer <= 0) targetSeq = 1;
    }

    function onCardLeave() {
      if (!dragging && sendTimer <= 0 && !toggledOpen) targetSeq = 0;
      hoverTiltX = 0;
      hoverTiltY = 0;
    }

    function onCardMove(e: PointerEvent) {
      if (!contactCard || dragging) return;
      const rect = contactCard.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      hoverTiltY = nx * 0.24;
      hoverTiltX = ny * 0.14;
    }

    function onCanvasPointerDown(e: PointerEvent) {
      dragging = true;
      dragMoved = false;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      renderer.domElement.setPointerCapture(e.pointerId);
    }

    function onCanvasPointerMove(e: PointerEvent) {
      if (!dragging) return;
      const dx = e.clientX - dragStartX;
      const dy = e.clientY - dragStartY;
      if (Math.hypot(dx, dy) > 5) dragMoved = true;
      dragRotY = clamp(dx * 0.0085, -0.85, 0.85);
      dragRotX = clamp(dy * 0.0065, -0.45, 0.45);
    }

    function onCanvasPointerUp(e: PointerEvent) {
      if (!dragging) return;
      dragging = false;
      if (renderer.domElement.hasPointerCapture(e.pointerId)) {
        renderer.domElement.releasePointerCapture(e.pointerId);
      }
      if (!dragMoved) {
        toggledOpen = !toggledOpen;
        targetSeq = toggledOpen ? 1 : 0;
      }
      dragRotX = 0;
      dragRotY = 0;
    }

    function onContactAction() {
      sendTimer = 1.05;
      sparkAge = 0.001;
      sparks.visible = true;
      targetSeq = 1;
    }

    contactCard?.addEventListener("pointerenter", onCardEnter);
    contactCard?.addEventListener("pointerleave", onCardLeave);
    contactCard?.addEventListener("pointermove", onCardMove);
    renderer.domElement.addEventListener("pointerdown", onCanvasPointerDown);
    renderer.domElement.addEventListener("pointermove", onCanvasPointerMove);
    renderer.domElement.addEventListener("pointerup", onCanvasPointerUp);
    renderer.domElement.addEventListener("pointercancel", onCanvasPointerUp);
    window.addEventListener("carddesk:contact-action", onContactAction);

    function renderFrame(dtSec: number) {
      floatPhase += dtSec * 1.4;

      if (sendTimer > 0) {
        sendTimer = Math.max(0, sendTimer - dtSec);
        if (sendTimer === 0 && !toggledOpen) {
          targetSeq = 0;
        }
      }

      // Smooth sequential timeline
      const seqSpeed = targetSeq > seq ? 2.4 : 2.8;
      seq += (targetSeq - seq) * Math.min(1, dtSec * seqSpeed * 2.2);
      if (Math.abs(targetSeq - seq) < 0.001) seq = targetSeq;

      // Stage 1 (0.00 -> 0.58): flap peels forward along -X (0 -> -3.42 rad) & shifts z (+0.084 -> -0.052) past horizontal
      const t1 = easeInOutCubic(clamp(seq / 0.58, 0, 1));
      flapPivot.rotation.x = -3.42 * t1;
      const backShift = easeInOutCubic(clamp((t1 - 0.35) / 0.65, 0, 1));
      flapPivot.position.z = lerp(0.084, -0.052, backShift);

      // Tuck top fold spine once past horizontal
      const pastHoriz = clamp((-flapPivot.rotation.x - Math.PI * 0.45) / (Math.PI * 0.4), 0, 1);
      spineMesh.scale.set(1, lerp(0.45, 0.14, pastHoriz), lerp(1, 0.65, pastHoriz));
      spineMesh.position.y = lerp(ENV_H / 2 - 0.006, ENV_H / 2 - 0.025, pastHoriz);

      // Stage 2 (0.50 -> 1.00): letterhead card slides smoothly upward out of open pocket
      const t2 = easeInOutCubic(clamp((seq - 0.5) / 0.5, 0, 1));
      const popLift = sendTimer > 0 ? Math.sin(clamp(1 - sendTimer / 1.05, 0, 1) * Math.PI) * 0.16 : 0;
      cardMesh.position.y = lerp(-0.06, 0.72, t2) + popLift;

      // Subtle seal bounce at the end of send choreography
      const sealBounce = sendTimer > 0 && sendTimer < 0.35
        ? 1 + Math.sin((sendTimer / 0.35) * Math.PI) * 0.14
        : 1;
      sealGroup.scale.setScalar(sealBounce);

      // Spark burst update
      if (sparkAge > 0) {
        sparkAge += dtSec * 1.15;
        if (sparkAge >= 1) {
          sparkAge = 0;
          sparks.visible = false;
          sparkMat.opacity = 0;
        } else {
          const posAttr = sparkGeo.getAttribute("position") as THREE.BufferAttribute;
          for (let i = 0; i < SPARK_COUNT; i += 1) {
            const v = sparkVelocities[i];
            posAttr.setXYZ(
              i,
              v.x * sparkAge,
              v.y * sparkAge - 0.5 * sparkAge * sparkAge + 0.15,
              v.z * sparkAge + 0.25,
            );
          }
          posAttr.needsUpdate = true;
          sparkMat.opacity = (1 - sparkAge) * 0.85;
        }
      }

      // Root orientation & subtle levitation
      const targetRotX = 0.06 + hoverTiltX + dragRotX + (sendTimer > 0 ? -0.1 : 0);
      const targetRotY = -0.14 + hoverTiltY + dragRotY;
      currentRotX += (targetRotX - currentRotX) * Math.min(1, dtSec * 8);
      currentRotY += (targetRotY - currentRotY) * Math.min(1, dtSec * 8);

      rootGroup.rotation.x = currentRotX;
      rootGroup.rotation.y = currentRotY;
      rootGroup.position.y = Math.sin(floatPhase) * 0.045 - t2 * 0.34;
      shadowMesh.scale.setScalar(1 - Math.sin(floatPhase) * 0.03);

      renderer.render(scene, camera);
    }

    function tick(now: number) {
      if (disposed) return;
      frameId = requestAnimationFrame(tick);
      const dtMs = lastNow ? Math.min(now - lastNow, 50) : 16.667;
      lastNow = now;
      renderFrame(dtMs / 1000);
    }

    function syncLoop() {
      if (disposed) return;
      const shouldRun = intersecting && !document.hidden;
      if (shouldRun && !frameId) {
        lastNow = 0;
        frameId = requestAnimationFrame(tick);
      } else if (!shouldRun && frameId) {
        cancelAnimationFrame(frameId);
        frameId = 0;
        lastNow = 0;
      }
    }

    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        intersecting = Boolean(entry?.isIntersecting);
        syncLoop();
      },
      { rootMargin: "200px", threshold: 0 },
    );
    intersectionObserver.observe(contactSection ?? host);
    document.addEventListener("visibilitychange", syncLoop);

    // Initial render
    renderFrame(0);

    return () => {
      disposed = true;
      if (frameId) cancelAnimationFrame(frameId);
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      themeObserver.disconnect();
      document.removeEventListener("visibilitychange", syncLoop);
      contactCard?.removeEventListener("pointerenter", onCardEnter);
      contactCard?.removeEventListener("pointerleave", onCardLeave);
      contactCard?.removeEventListener("pointermove", onCardMove);
      renderer.domElement.removeEventListener("pointerdown", onCanvasPointerDown);
      renderer.domElement.removeEventListener("pointermove", onCanvasPointerMove);
      renderer.domElement.removeEventListener("pointerup", onCanvasPointerUp);
      renderer.domElement.removeEventListener("pointercancel", onCanvasPointerUp);
      window.removeEventListener("carddesk:contact-action", onContactAction);

      backGeo.dispose();
      liningGeo.dispose();
      sideGussetGeo.dispose();
      bottomGussetGeo.dispose();
      cardGeo.dispose();
      pocketGeo.dispose();
      ridgeGeo.dispose();
      spineGeo.dispose();
      flapGeo.dispose();
      flapLiningGeo.dispose();
      sealOuterGeo.dispose();
      sealRingGeo.dispose();
      shadowGeo.dispose();
      sparkGeo.dispose();

      bodyMat.dispose();
      flapMat.dispose();
      liningMat.dispose();
      cardEdgeMat.dispose();
      cardFrontMat.dispose();
      sealWaxMat.dispose();
      sealRingMat.dispose();
      shadowMat.dispose();
      sparkMat.dispose();

      cottonBump.dispose();
      sealBump.dispose();
      cardTex.dispose();
      shadowTex.dispose();
      envRT.dispose();

      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [onFallback]);

  return (
    <div
      ref={hostRef}
      className="contact-envelope contact-envelope-3d"
      data-decor=""
      aria-hidden="true"
    />
  );
}
