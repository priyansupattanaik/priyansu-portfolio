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
  /** Floor grid under the logo. Default false for clean navbar integration. */
  grid?: boolean;
  /** Mouse-wheel zoom. Off by default so it never hijacks page scroll. */
  zoomable?: boolean;
  label?: string;
};

export function PixelLogo3D({
  className,
  grid = false,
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
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
      if (!renderer.getContext()) return;
    } catch {
      return; // Fallback SVG remains active when hardware rendering is unavailable.
    }

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    const canvas = renderer.domElement;
    canvas.style.cssText =
      "position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y;cursor:pointer";
    host.appendChild(canvas);
    if (fallback) fallback.style.display = "none";

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 200);

    // Grayscale studio environment for metallic obsidian reflections.
    const envCanvas = document.createElement("canvas");
    envCanvas.width = 1024;
    envCanvas.height = 512;
    const g = envCanvas.getContext("2d");
    if (g) {
      const gr = g.createLinearGradient(0, 0, 0, 512);
      gr.addColorStop(0, "rgb(58, 58, 66)");
      gr.addColorStop(0.5, "rgb(12, 12, 15)");
      gr.addColorStop(1, "rgb(32, 32, 38)");
      g.fillStyle = gr;
      g.fillRect(0, 0, 1024, 512);
      g.fillStyle = "#ffffff";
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

    scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    const key = new THREE.DirectionalLight(0xffffff, 3);
    key.position.set(6, 9, 12);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xffffff, 2.2);
    rim.position.set(-8, 2, -10);
    scene.add(rim);

    const geo = new THREE.BoxGeometry(0.92, 0.92, 0.92);
    const edgeGeo = new THREE.EdgesGeometry(geo);
    const mat = new THREE.MeshPhysicalMaterial({
      color: 0x060607,
      metalness: 0.7,
      roughness: 0.12,
      clearcoat: 1,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.3,
    });
    const edgeMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.4 });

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
          scatter: new THREE.Vector3(rand(20), rand(14), rand(16)),
          srot: new THREE.Vector3(Math.random() * 6, Math.random() * 6, Math.random() * 6),
          wait: 0,
          pop: 0,
        });
      }
    }

    function rebuild() {
      for (const c of cubes) {
        c.mesh.position.copy(c.home);
        c.mesh.rotation.set(0, 0, 0);
        c.wait = 0;
      }
    }
    rebuild();

    // Floor grid & dust (active if grid prop is true)
    let gridObj: THREE.GridHelper | null = null;
    let dust: THREE.Points | null = null;
    let dustGeo: THREE.BufferGeometry | null = null;
    let dustMat: THREE.PointsMaterial | null = null;

    if (grid) {
      const dustCount = 320;
      const dustPos = new Float32Array(dustCount * 3);
      for (let i = 0; i < dustCount; i++) {
        dustPos[i * 3] = rand(70);
        dustPos[i * 3 + 1] = rand(40);
        dustPos[i * 3 + 2] = -Math.random() * 40 - 4;
      }
      dustGeo = new THREE.BufferGeometry();
      dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
      dustMat = new THREE.PointsMaterial({
        size: 0.14,
        transparent: true,
        opacity: 0.5,
        depthWrite: false,
      });
      dust = new THREE.Points(dustGeo, dustMat);
      scene.add(dust);
    }

    function applyTheme() {
      const dark = readDark();
      edgeMat.opacity = dark ? 0.55 : 0.35;
      if (dustMat) dustMat.color.set(dark ? 0xb0b0ba : 0x4a4a52);
      renderer.toneMappingExposure = dark ? 1.35 : 1.15;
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
    let rotY = -0.4;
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
    let baseZ = 24;
    let scattered = false;
    let last = { x: 0, y: 0 };
    const ndc = new THREE.Vector2();
    const ray = new THREE.Raycaster();
    const wp = new THREE.Vector3();

    function setScatter(v: boolean) {
      scattered = v;
      if (v) for (const c of cubes) c.scatter.set(rand(20), rand(14), rand(16));
    }
    function setNdc(e: PointerEvent) {
      const r = host?.getBoundingClientRect();
      if (!r || r.width === 0 || r.height === 0) return;
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
      ndc.set(tx, -ty);
    }
    const onDown = (e: PointerEvent) => {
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
      if (moved >= 5 && !canvas.hasPointerCapture(e.pointerId)) {
        try {
          canvas.setPointerCapture(e.pointerId);
        } catch {
          // ignore
        }
      }
      velY = dx * 0.01;
      velX = dy * 0.01;
      rotY += velY;
      rotX = Math.max(-1.2, Math.min(1.2, rotX + velX));
    };
    const onUp = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      idleSince = performance.now();
      if (canvas.hasPointerCapture(e.pointerId)) {
        try {
          canvas.releasePointerCapture(e.pointerId);
        } catch {
          // ignore
        }
      }
      if (moved < 5 && e.type === "pointerup") {
        setScatter(!scattered);
      }
    };
    const onLeave = () => {
      hover = false;
      tx = 0;
      ty = 0;
    };
    const onDbl = () => {
      rotX = 0.12;
      rotY = -0.4;
      velX = velY = 0;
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
    canvas.addEventListener("dblclick", onDbl);
    if (zoomable) canvas.addEventListener("wheel", onWheel, { passive: false });

    const ro = new ResizeObserver(() => {
      if (!host) return;
      const w = Math.max(1, host.clientWidth);
      const h = Math.max(1, host.clientHeight);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      baseZ = Math.max(22, 25 / camera.aspect);
    });
    ro.observe(host);

    let onScreen = true;
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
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
          const sway = Math.sin(t * 0.6) * 0.5 - 0.2;
          const ry = ((((rotY + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) - Math.PI;
          rotY = ry + (sway - ry) * 0.02;
          rotX += (0.12 - rotX) * 0.02;
        }
      }
      tiltX += (ty * 0.1 - tiltX) * 0.06;
      tiltY += (tx * 0.16 - tiltY) * 0.06;
      logo.rotation.set(rotX + tiltX, rotY + tiltY, 0);
      logo.position.y = reduce ? 0 : Math.sin(t * 1.1) * 0.2;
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
        const k = scattered ? 0.06 : 0.12;
        const m = c.mesh;
        m.position.x += (tp.x - m.position.x) * k;
        m.position.y += (tp.y - m.position.y) * k;
        m.position.z += ((scattered ? tp.z : tp.z + c.pop * 2.2) - m.position.z) * k;
        m.rotation.x += ((scattered ? c.srot.x : 0) - m.rotation.x) * k;
        m.rotation.y += ((scattered ? c.srot.y : 0) - m.rotation.y) * k;
        m.rotation.z += ((scattered ? c.srot.z : 0) - m.rotation.z) * k;
        m.scale.setScalar(1 + c.pop * 0.12);
      }
      if (dust) {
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
      canvas.removeEventListener("dblclick", onDbl);
      canvas.removeEventListener("wheel", onWheel);
      if (gridObj) {
        gridObj.geometry.dispose();
        (gridObj.material as THREE.Material).dispose();
      }
      if (dustGeo) dustGeo.dispose();
      if (dustMat) dustMat.dispose();
      geo.dispose();
      edgeGeo.dispose();
      mat.dispose();
      edgeMat.dispose();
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
      {/* Static pixel logo: displayed on initial paint, SSR, and as crisp vector fallback */}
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
