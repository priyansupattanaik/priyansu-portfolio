"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

const GLYPH = ["11110", "10001", "10001", "11110", "10000", "10000", "10000"];
const OFFSETS = [0, 6];

const PIXELS: { x: number; y: number }[] = OFFSETS.flatMap((ox) =>
  GLYPH.flatMap((row, r) =>
    [...row].flatMap((ch, c) => (ch === "1" ? [{ x: ox + c, y: r }] : [])),
  ),
);

/** Reads the site theme: .dark/.light class or data-theme on <html>, else the OS setting. */
function readDark(): boolean {
  if (typeof document === "undefined") return false;
  const el = document.documentElement;
  const attr = el.getAttribute("data-theme");
  if (attr === "dark" || el.classList.contains("dark")) return true;
  if (attr === "light" || el.classList.contains("light")) return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

type Cube = {
  mesh: THREE.Mesh;
  home: THREE.Vector3;
  scatter: THREE.Vector3;
  srot: THREE.Vector3;
  wait: number;
  pop: number;
};

type Props = {
  className?: string;
  /** Floor grid under the logo. Default true. */
  grid?: boolean;
  /** Mouse-wheel zoom. Off by default so it never hijacks page scroll. */
  zoomable?: boolean;
  label?: string;
};

export default function PixelLogo3D({
  className,
  grid = true,
  zoomable = false,
  label = "Priyansu Pattanaik pixel logo",
}: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const fallbackRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    const fallback = fallbackRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return; // WebGL unavailable: the static SVG fallback stays visible.
    }

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    renderer.setPixelRatio(dpr);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    const canvas = renderer.domElement;
    canvas.style.cssText =
      "position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y;cursor:pointer;";
    host.appendChild(canvas);
    if (fallback) fallback.style.display = "none";

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 200);

    // Grayscale studio environment for clean reflection definition
    const envCanvas = document.createElement("canvas");
    envCanvas.width = 1024;
    envCanvas.height = 512;
    const g = envCanvas.getContext("2d");
    if (g) {
      const gr = g.createLinearGradient(0, 0, 0, 512);
      gr.addColorStop(0, "#3a3a42");
      gr.addColorStop(0.5, "#0c0c0f");
      gr.addColorStop(1, "#202026");
      g.fillStyle = gr;
      g.fillRect(0, 0, 1024, 512);
      g.fillStyle = "#fff";
      const boxes: [number, number, number, number, number][] = [
        [90, 60, 170, 120, 1],
        [420, 36, 240, 56, 0.95],
        [720, 90, 150, 170, 1],
        [880, 220, 90, 90, 0.8],
        [240, 300, 220, 36, 0.6],
        [560, 330, 160, 28, 0.5],
      ];
      for (const [x, y, w, h, a] of boxes) {
        g.globalAlpha = a;
        g.fillRect(x, y, w, h);
      }
    }
    const envTex = new THREE.CanvasTexture(envCanvas);
    envTex.mapping = THREE.EquirectangularReflectionMapping;
    envTex.colorSpace = THREE.SRGBColorSpace;
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromEquirectangular(envTex);
    scene.environment = envRT.texture;
    envTex.dispose();
    pmrem.dispose();

    scene.add(new THREE.AmbientLight(0xffffff, 0.75));
    const key = new THREE.DirectionalLight(0xffffff, 3.2);
    key.position.set(6, 9, 12);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xffffff, 2.4);
    rim.position.set(-8, 2, -10);
    scene.add(rim);
    const fill = new THREE.DirectionalLight(0xdde8ff, 1.2);
    fill.position.set(0, -6, 8);
    scene.add(fill);

    const geo = new THREE.BoxGeometry(0.92, 0.92, 0.92);
    const edgeGeo = new THREE.EdgesGeometry(geo);
    const mat = new THREE.MeshPhysicalMaterial({
      color: 0x090a0d,
      metalness: 0.75,
      roughness: 0.12,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1.4,
    });
    const edgeMat = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.4,
    });

    const logo = new THREE.Group();
    scene.add(logo);
    const rand = (n: number) => (Math.random() - 0.5) * n;
    const cubes: Cube[] = [];
    for (const p of PIXELS) {
      for (let z = -1; z <= 1; z++) {
        const mesh = new THREE.Mesh(geo, mat);
        mesh.add(new THREE.LineSegments(edgeGeo, edgeMat));
        logo.add(mesh);
        cubes.push({
          mesh,
          home: new THREE.Vector3(p.x - 5, 6 - p.y - 3, z),
          scatter: new THREE.Vector3(),
          srot: new THREE.Vector3(),
          wait: 0,
          pop: 0,
        });
      }
    }

    function initScatterDestinations() {
      for (const c of cubes) {
        const ox = c.home.x;
        const oy = c.home.y;
        const dirX = ox === 0 ? (Math.random() - 0.5) * 2 : Math.sign(ox);
        const dirY = oy === 0 ? (Math.random() - 0.5) * 2 : Math.sign(oy);
        c.scatter.set(
          ox * 1.6 + dirX * (1.8 + Math.random() * 2.5),
          oy * 1.5 + dirY * (1.4 + Math.random() * 2.2),
          c.home.z + (Math.random() - 0.5) * 6,
        );
        c.srot.set(
          (Math.random() - 0.5) * Math.PI * 2,
          (Math.random() - 0.5) * Math.PI * 2,
          (Math.random() - 0.5) * Math.PI * 2,
        );
      }
    }
    initScatterDestinations();

    function rebuild() {
      const now = performance.now();
      for (const c of cubes) {
        if (reduce) {
          c.mesh.position.copy(c.home);
          c.mesh.rotation.set(0, 0, 0);
          c.wait = 0;
          continue;
        }
        c.mesh.position.set(c.home.x, c.home.y + 12 + Math.random() * 8, c.home.z + rand(6));
        c.mesh.rotation.set(Math.random() * 4, Math.random() * 4, Math.random() * 4);
        c.wait = now + (c.home.x + 5) * 50 + Math.random() * 200;
      }
    }
    rebuild();

    // Floor grid and pixel dust (used only in showcase mode)
    let gridObj: THREE.GridHelper | null = null;
    const dustCount = 180;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = rand(60);
      dustPos[i * 3 + 1] = rand(30);
      dustPos[i * 3 + 2] = -Math.random() * 30 - 4;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      size: 0.14,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    });
    const dust = new THREE.Points(dustGeo, dustMat);
    dust.visible = grid;
    scene.add(dust);

    function applyTheme() {
      const dark = readDark();
      edgeMat.opacity = dark ? 0.75 : 0.35;
      edgeMat.color.set(dark ? 0xffffff : 0x1f242d);
      mat.color.set(dark ? 0x16181f : 0x090a0d);
      mat.roughness = dark ? 0.15 : 0.1;
      mat.metalness = dark ? 0.8 : 0.65;
      dustMat.color.set(dark ? 0xb0b0ba : 0x4a4a52);
      renderer.toneMappingExposure = dark ? 1.4 : 1.15;
      dust.visible = grid;

      if (gridObj) {
        scene.remove(gridObj);
        gridObj.geometry.dispose();
        (gridObj.material as THREE.Material).dispose();
        gridObj = null;
      }
      if (grid) {
        gridObj = new THREE.GridHelper(
          80,
          40,
          dark ? 0x55555e : 0x808088,
          dark ? 0x2a2a30 : 0xa0a0a8,
        );
        gridObj.position.y = -6;
        const gm = gridObj.material as THREE.LineBasicMaterial;
        gm.transparent = true;
        gm.opacity = 0.55;
        scene.add(gridObj);
      }
    }
    applyTheme();

    const mo = new MutationObserver(applyTheme);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme"] });
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", applyTheme);

    // Interaction
    let rotX = 0.12;
    let rotY = -0.35;
    let velX = 0;
    let velY = 0;
    let dragging = false;
    let moved = 0;
    let idleSince = 0;
    let tx = 0;
    let ty = 0;
    let tiltX = 0;
    let tiltY = 0;
    let hover = false;
    let zoom = 1;
    let zoomT = 1;
    let baseZ = 12.5;
    let scattered = false;
    let last = { x: 0, y: 0 };
    const ndc = new THREE.Vector2();
    const ray = new THREE.Raycaster();
    const wp = new THREE.Vector3();

    function setScatter(v: boolean) {
      scattered = v;
      if (v) {
        initScatterDestinations();
      }
      for (const c of cubes) {
        c.wait = 0; // instantly animate without staggered entrance block
      }
    }

    function setNdc(e: PointerEvent) {
      const r = host!.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
      ndc.set(tx, -ty);
    }

    const onDown = (e: PointerEvent) => {
      canvas.setPointerCapture(e.pointerId);
      canvas.style.cursor = "grabbing";
      dragging = true;
      moved = 0;
      velX = velY = 0;
      last = { x: e.clientX, y: e.clientY };
    };

    const onMove = (e: PointerEvent) => {
      setNdc(e);
      hover = true;
      if (!dragging) return;
      const dx = e.clientX - last.x;
      const dy = e.clientY - last.y;
      last = { x: e.clientX, y: e.clientY };
      moved += Math.abs(dx) + Math.abs(dy);
      velY = dx * 0.01;
      velX = dy * 0.01;
      rotY += velY;
      rotX = Math.max(-1.2, Math.min(1.2, rotX + velX));
    };

    const onUp = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      canvas.style.cursor = "pointer";
      idleSince = performance.now();
      if (moved < 10 && (e.type === "pointerup" || e.type === "pointercancel")) {
        setScatter(!scattered);
      }
    };

    const onClick = (e: MouseEvent) => {
      // Prevent anchor from jumping page when tapping or clicking the canvas to scatter
      if (moved < 10) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    const onLeave = () => {
      hover = false;
      tx = 0;
      ty = 0;
      canvas.style.cursor = "pointer";
    };

    const onDbl = (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      rotX = 0.12;
      rotY = -0.35;
      velX = 0;
      velY = 0;
      zoomT = 1;
      setScatter(false);
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      zoomT = Math.min(1.7, Math.max(0.5, zoomT * (1 + e.deltaY * 0.001)));
    };

    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("click", onClick);
    canvas.addEventListener("dblclick", onDbl);
    if (zoomable) canvas.addEventListener("wheel", onWheel, { passive: false });

    const ro = new ResizeObserver(() => {
      const w = Math.max(1, host.clientWidth);
      const h = Math.max(1, host.clientHeight);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();

      const vertFovRad = (camera.fov * Math.PI) / 360;
      const fitHeight = grid ? 14 : 7.8;
      const fitWidth = grid ? 24 : 12.8;
      const distForHeight = fitHeight / (2 * Math.tan(vertFovRad));
      const distForWidth = fitWidth / (2 * Math.tan(vertFovRad) * camera.aspect);
      baseZ = Math.max(distForHeight, distForWidth);
    });
    ro.observe(host);

    let onScreen = true;
    const io = new IntersectionObserver(([entry]) => {
      if (entry) onScreen = entry.isIntersecting;
    });
    io.observe(host);

    let raf = 0;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (!onScreen || document.hidden) return;
      const t = now / 1000;
      if (!dragging) {
        rotY += velY;
        rotX += velX;
        velX *= 0.94;
        velY *= 0.94;
        if (!reduce && now - idleSince > 2200) {
          const sway = Math.sin(t * 0.6) * 0.4 - 0.2;
          const ry = ((((rotY + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) - Math.PI;
          rotY = ry + (sway - ry) * 0.02;
          rotX += (0.12 - rotX) * 0.02;
        }
      }
      tiltX += (ty * 0.1 - tiltX) * 0.06;
      tiltY += (tx * 0.16 - tiltY) * 0.06;
      logo.rotation.set(rotX + tiltX, rotY + tiltY, 0);
      logo.position.y = reduce ? 0 : Math.sin(t * 1.1) * 0.18;
      zoom += (zoomT - zoom) * 0.1;
      camera.position.set(0, 0, baseZ * zoom);
      logo.updateMatrixWorld(true);

      const probe = hover && !dragging && !scattered;
      if (probe) ray.setFromCamera(ndc, camera);
      for (const c of cubes) {
        if (now < c.wait) continue;
        let pop = 0;
        if (probe) {
          c.mesh.getWorldPosition(wp);
          pop = Math.max(0, 1 - ray.ray.distanceToPoint(wp) / 2.4);
        }
        c.pop += (pop - c.pop) * 0.18;
        const tp = scattered ? c.scatter : c.home;
        const k = scattered ? 0.08 : 0.14;
        const m = c.mesh;
        m.position.x += (tp.x - m.position.x) * k;
        m.position.y += (tp.y - m.position.y) * k;
        m.position.z += ((scattered ? tp.z : tp.z + c.pop * 2.2) - m.position.z) * k;
        m.rotation.x += ((scattered ? c.srot.x : 0) - m.rotation.x) * k;
        m.rotation.y += ((scattered ? c.srot.y : 0) - m.rotation.y) * k;
        m.rotation.z += ((scattered ? c.srot.z : 0) - m.rotation.z) * k;
        m.scale.setScalar(1 + c.pop * 0.12);
      }
      if (grid) {
        dust.rotation.y = t * 0.01 + tx * 0.03;
        dust.rotation.x = ty * 0.02;
      }
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      mq.removeEventListener("change", applyTheme);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("click", onClick);
      canvas.removeEventListener("dblclick", onDbl);
      canvas.removeEventListener("wheel", onWheel);
      if (gridObj) {
        gridObj.geometry.dispose();
        (gridObj.material as THREE.Material).dispose();
      }
      geo.dispose();
      edgeGeo.dispose();
      mat.dispose();
      edgeMat.dispose();
      dustGeo.dispose();
      dustMat.dispose();
      envRT.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
      if (fallback) fallback.style.display = "";
    };
  }, [grid, zoomable]);

  return (
    <div
      ref={hostRef}
      className={className}
      role="img"
      aria-label={label}
      style={{ position: "relative", width: "100%", height: "100%", touchAction: "pan-y" }}
    >
      {/* Static pixel logo fallback shown on first paint / before WebGL mount */}
      <svg
        ref={fallbackRef}
        viewBox="-1 -1 13 9"
        width="100%"
        height="100%"
        fill="currentColor"
        aria-hidden="true"
        style={{ display: "block" }}
      >
        {PIXELS.map((p) => (
          <rect key={`${p.x}-${p.y}`} x={p.x} y={p.y} width={0.92} height={0.92} />
        ))}
      </svg>
    </div>
  );
}
