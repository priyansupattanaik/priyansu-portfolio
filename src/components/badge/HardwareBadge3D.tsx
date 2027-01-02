"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import {
  createCardTextures,
  createEmvChipTexture,
  createLanyardTextures,
  createStudioEnvironment,
  type BadgeThemeMode,
} from "./hardwareBadgeTextures";
import {
  ANCHOR_POS,
  CARD_H,
  CARD_W,
  createHardwareRig,
  createVerletRope,
  createVolumetricLanyardRibbon,
  NODE_COUNT,
} from "./hardwareBadgeGeometry";

export interface HardwareBadge3DProps {
  onReady?: () => void;
  onFallback?: () => void;
}

function readThemeMode(): BadgeThemeMode {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

export function HardwareBadge3D({ onReady, onFallback }: HardwareBadge3DProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [cursorState, setCursorState] = useState<"default" | "grab" | "grabbing">("default");
  const [flipped, setFlipped] = useState(false);

  const onReadyRef = useRef(onReady);
  const onFallbackRef = useRef(onFallback);

  useEffect(() => {
    onReadyRef.current = onReady;
    onFallbackRef.current = onFallback;
  }, [onReady, onFallback]);

  // Ref bridge so keyboard handler can trigger flip inside the WebGL loop
  const flipTriggerRef = useRef<((impulseDir?: number) => void) | null>(null);
  const nudgeTriggerRef = useRef<((dx: number, dy: number) => void) | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      onFallbackRef.current?.();
      return;
    }

    const gl = renderer.getContext();
    if (!gl) {
      renderer.dispose();
      onFallbackRef.current?.();
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;

    const canvas = renderer.domElement;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    canvas.style.touchAction = "none";
    host.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 40);
    camera.position.set(0, 0.28, 8.2);
    camera.lookAt(0, 0.05, 0);

    // Studio Softbox + Negative-Fill HDRI
    let currentTheme = readThemeMode();
    let envRT = createStudioEnvironment(renderer, currentTheme);
    scene.environment = envRT.texture;
    scene.environmentIntensity = currentTheme === "dark" ? 1.12 : 1.04;

    // Key DirectionalLight casting live soft shadow onto transparent ShadowMaterial wall
    const keyLight = new THREE.DirectionalLight(0xfff9f0, currentTheme === "dark" ? 1.9 : 2.15);
    keyLight.position.set(-2.8, 3.6, 5.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 16;
    keyLight.shadow.camera.left = -3.6;
    keyLight.shadow.camera.right = 3.6;
    keyLight.shadow.camera.top = 4.5;
    keyLight.shadow.camera.bottom = -4.0;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x8ea8ff, currentTheme === "dark" ? 1.1 : 0.75);
    rimLight.position.set(4.0, 1.5, -2.5);
    scene.add(rimLight);

    const ambientLight = new THREE.AmbientLight(0xdce6ff, currentTheme === "dark" ? 0.42 : 0.6);
    scene.add(ambientLight);

    // Shadow-receiving wall at z = -1.05
    const shadowWallGeo = new THREE.PlaneGeometry(14, 14);
    const shadowWallMat = new THREE.ShadowMaterial({
      color: 0x0c1220,
      opacity: currentTheme === "dark" ? 0.34 : 0.14,
    });
    const shadowWall = new THREE.Mesh(shadowWallGeo, shadowWallMat);
    shadowWall.position.set(0, 0, -1.05);
    shadowWall.receiveShadow = true;
    scene.add(shadowWall);

    // Procedural Textures & Materials
    const lanyardTex = createLanyardTextures();
    const cardTex = createCardTextures(currentTheme);
    const chipTex = createEmvChipTexture();

    const lanyardMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: lanyardTex.map,
      bumpMap: lanyardTex.bumpMap,
      bumpScale: 0.018,
      roughnessMap: lanyardTex.roughnessMap,
      roughness: 0.82,
      metalness: 0.02,
      sheen: 0.55,
      sheenRoughness: 0.62,
      sheenColor: new THREE.Color(0x8ea8ff),
    });

    // Physics + Volumetric Lanyard + 4-Piece Steel Clasp + CR80 Card
    const rope = createVerletRope();
    const ribbon = createVolumetricLanyardRibbon(lanyardMat);
    scene.add(ribbon.group);

    const rig = createHardwareRig(cardTex.frontMap, cardTex.backMap, chipTex);
    scene.add(rig.hardwareRig);

    const applyThemeMaterials = (theme: BadgeThemeMode) => {
      const isDark = theme === "dark";
      cardTex.updateTheme(theme);

      rig.pvcMaterial.color.setHex(isDark ? 0x171c28 : 0xf0f3f8);
      rig.pvcMaterial.roughness = isDark ? 0.32 : 0.42;
      rig.pvcMaterial.clearcoat = isDark ? 0.82 : 0.62;

      rig.frontFaceMaterial.roughness = isDark ? 0.32 : 0.42;
      rig.frontFaceMaterial.clearcoat = isDark ? 0.82 : 0.62;

      rig.backFaceMaterial.roughness = isDark ? 0.32 : 0.42;
      rig.backFaceMaterial.clearcoat = isDark ? 0.82 : 0.62;

      shadowWallMat.opacity = isDark ? 0.34 : 0.14;
      keyLight.intensity = isDark ? 1.9 : 2.15;
      rimLight.intensity = isDark ? 1.1 : 0.75;
      ambientLight.intensity = isDark ? 0.42 : 0.6;
      scene.environmentIntensity = isDark ? 1.12 : 1.04;

      const prevEnv = envRT;
      envRT = createStudioEnvironment(renderer, theme);
      scene.environment = envRT.texture;
      prevEnv.dispose();
    };

    // Apply initial theme surface values
    if (currentTheme === "dark") {
      rig.pvcMaterial.color.setHex(0x171c28);
      rig.pvcMaterial.roughness = 0.32;
      rig.pvcMaterial.clearcoat = 0.82;
      rig.frontFaceMaterial.roughness = 0.32;
      rig.frontFaceMaterial.clearcoat = 0.82;
      rig.backFaceMaterial.roughness = 0.32;
      rig.backFaceMaterial.clearcoat = 0.82;
    }

    // Observe SolarSync theme changes on <html data-theme="...">
    const themeObserver = new MutationObserver(() => {
      const nextTheme = readThemeMode();
      if (nextTheme !== currentTheme) {
        currentTheme = nextTheme;
        applyThemeMaterials(nextTheme);
      }
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    // Top-edge mask: the strap fades out below the fixed navbar instead of
    // crossing behind it. The cut follows the navbar bottom and the card top.
    let lastStrapCut = -1;
    const updateStrapMask = () => {
      const rect = host.getBoundingClientRect();
      const navEl = document.querySelector(".nav-root");
      const navBottom = navEl ? navEl.getBoundingClientRect().bottom : 0;
      const cut = Math.max(0, Math.round(navBottom - rect.top + 6));
      if (cut === lastStrapCut) return;
      lastStrapCut = cut;
      host.style.setProperty("--hw-strap-cut", `${cut}px`);
    };

    // Resize handling
    const updateSize = () => {
      const rect = host.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width));
      const h = Math.max(1, Math.round(rect.height));
      const aspect = w / h;
      camera.aspect = aspect;
      camera.position.z =
        aspect < 0.7
          ? THREE.MathUtils.clamp(8.2 * Math.pow(0.7 / aspect, 1.55), 8.2, 13.0)
          : 8.2;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      updateStrapMask();
    };
    updateSize();
    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(host);

    // Interactive state
    const raycaster = new THREE.Raycaster();
    const dragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const pointerNDC = new THREE.Vector2();
    const planeHit = new THREE.Vector3();
    const dragOffset = new THREE.Vector3();

    let isDragging = false;
    let activePointerId: number | null = null;
    let dragTarget: THREE.Vector3 | null = null;
    let lastPointerX = 0;
    let lastMoveTime = 0;

    // Rotation & secondary inertia state (subtle resting yaw bias toward hero H1 + CTA)
    const REST_YAW = -0.09;
    let cardYaw = REST_YAW;
    let yawVel = 0;
    let targetFlip = REST_YAW; // REST_YAW (front) or Math.PI + REST_YAW (back)
    let hoverTiltX = 0;
    let hoverTiltY = 0;
    let targetHoverX = 0;
    let targetHoverY = 0;
    let secPitch = 0;
    let secRoll = 0;
    let secPitchVel = 0;
    let secRollVel = 0;

    const prevTipPos = rope.pos[NODE_COUNT - 1].clone();
    const tipVel = new THREE.Vector3();
    const segDir = new THREE.Vector3();
    const rigBaseQuat = new THREE.Quaternion();
    const downVec = new THREE.Vector3(0, -1, 0);
    const euler = new THREE.Euler();
    const cardQuat = new THREE.Quaternion();

    const interactiveTargets = [...rig.raycastTargets, ...ribbon.group.children];

    const setNDC = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    // Card footprint relative to the lanyard tip (card hangs below the clasp)
    const CARD_HALF_W = CARD_W / 2;
    const CARD_TOP_OFFSET = 0.18;
    const CARD_DROP = 0.42 + CARD_H - 0.24;
    const VIEW_PAD = 0.28;
    const probe = new THREE.Vector3();

    const worldAtNDC = (nx: number, ny: number) => {
      probe.set(nx, ny, 0.5).unproject(camera);
      probe.sub(camera.position).normalize();
      const t = -camera.position.z / probe.z;
      return {
        x: camera.position.x + probe.x * t,
        y: camera.position.y + probe.y * t,
      };
    };

    const getViewBounds = () => {
      const rect = canvas.getBoundingClientRect();
      const navEl = document.querySelector(".nav-root, .nav-bar, header, nav");
      const navBottom = navEl ? navEl.getBoundingClientRect().bottom : rect.top;
      const topCss = Math.min(rect.bottom, Math.max(rect.top, navBottom));
      const bottomCss = rect.bottom;
      const toNdcY = (cssY: number) => 1 - ((cssY - rect.top) / rect.height) * 2;
      const top = worldAtNDC(0, toNdcY(topCss)).y;
      const bottom = worldAtNDC(0, toNdcY(bottomCss)).y;
      return {
        left: worldAtNDC(-1, 0).x,
        right: worldAtNDC(1, 0).x,
        top: Math.max(top, bottom + 0.5),
        bottom,
      };
    };

    // Conservative card extents for a given tip position: the card hangs along
    // the rope direction, so a tilted card reaches further sideways and upward.
    const cardExtents = (x: number, y: number) => {
      const vx = x - ANCHOR_POS.x;
      const vy = y - ANCHOR_POS.y;
      const len = Math.hypot(vx, vy) || 1;
      const dx = Math.abs(vx / len);
      const dy = Math.abs(vy / len);
      return {
        halfX: CARD_HALF_W * dy + CARD_DROP * dx,
        up: CARD_HALF_W * dx + CARD_TOP_OFFSET * dy,
        down: CARD_DROP * dy + CARD_HALF_W * dx,
      };
    };

    const clampDragTarget = (target: THREE.Vector3) => {
      const bounds = getViewBounds();
      const feasible = (x: number, y: number) => {
        const e = cardExtents(x, y);
        return (
          x - e.halfX >= bounds.left + VIEW_PAD &&
          x + e.halfX <= bounds.right - VIEW_PAD
        );
      };
      const bisectX = (x: number, y: number) => {
        if (feasible(x, y) || x === 0) return x;
        let lo = Math.min(0, x);
        let hi = Math.max(0, x);
        for (let i = 0; i < 14; i++) {
          const mid = (lo + hi) / 2;
          if (feasible(mid, y)) {
            if (x > 0) lo = mid;
            else hi = mid;
          } else if (x > 0) {
            hi = mid;
          } else {
            lo = mid;
          }
        }
        return x > 0 ? lo : hi;
      };

      let x = target.x;
      let y = target.y;
      for (let i = 0; i < 3; i++) {
        const e = cardExtents(x, y);
        y = THREE.MathUtils.clamp(
          y,
          bounds.bottom + e.down + VIEW_PAD,
          bounds.top - e.up - VIEW_PAD,
        );
        x = bisectX(x, y);
      }
      target.x = x;
      target.y = y;
      return target;
    };

    const triggerFlip = (impulseDir = 1) => {
      const isBack = Math.round((targetFlip - REST_YAW) / Math.PI) % 2 !== 0;
      targetFlip = isBack ? REST_YAW : Math.PI + REST_YAW;
      yawVel += impulseDir * 6.5;
      // Subtle tactile swing impulse
      rope.pos[NODE_COUNT - 1].x += impulseDir * 0.08;
      setFlipped(!isBack);
      window.dispatchEvent(new Event("carddesk:badge-flip"));
    };

    flipTriggerRef.current = triggerFlip;
    nudgeTriggerRef.current = (dx: number, dy: number) => {
      rope.pos[NODE_COUNT - 1].x += dx * 0.25;
      rope.pos[NODE_COUNT - 1].y += dy * 0.25;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      setNDC(e.clientX, e.clientY);
      raycaster.setFromCamera(pointerNDC, camera);
      const hits = raycaster.intersectObjects(interactiveTargets, true);
      if (hits.length === 0) return;

      isDragging = true;
      activePointerId = e.pointerId;
      canvas.setPointerCapture(e.pointerId);
      setCursorState("grabbing");
      window.dispatchEvent(new Event("carddesk:badge-drag"));

      if (raycaster.ray.intersectPlane(dragPlane, planeHit)) {
        dragOffset.subVectors(rope.pos[NODE_COUNT - 1], planeHit);
        dragTarget = rope.pos[NODE_COUNT - 1].clone();
      }
      lastPointerX = e.clientX;
      lastMoveTime = performance.now();
    };

    const onPointerMove = (e: PointerEvent) => {
      setNDC(e.clientX, e.clientY);
      raycaster.setFromCamera(pointerNDC, camera);

      if (isDragging && e.pointerId === activePointerId) {
        if (raycaster.ray.intersectPlane(dragPlane, planeHit)) {
          const nextTarget = planeHit.clone().add(dragOffset);
          // Clamp so the full card stays inside the canvas and below the navbar
          clampDragTarget(nextTarget);
          nextTarget.z = THREE.MathUtils.clamp(nextTarget.z, -0.6, 1.4);
          dragTarget = nextTarget;
        }

        const now = performance.now();
        const dtMs = Math.max(4, now - lastMoveTime);
        const dx = e.clientX - lastPointerX;
        const vx = dx / dtMs; // px/ms
        yawVel += THREE.MathUtils.clamp(vx * 3.8, -14, 14) * 0.35;
        lastPointerX = e.clientX;
        lastMoveTime = now;
        return;
      }

      const hits = raycaster.intersectObjects(interactiveTargets, true);
      if (hits.length > 0) {
        setCursorState("grab");
        targetHoverY = pointerNDC.x * 0.16;
        targetHoverX = -pointerNDC.y * 0.11;
      } else {
        setCursorState("default");
        targetHoverX = 0;
        targetHoverY = 0;
      }
    };

    const endDrag = (e: PointerEvent) => {
      if (!isDragging || e.pointerId !== activePointerId) return;
      isDragging = false;
      activePointerId = null;
      dragTarget = null;
      if (canvas.hasPointerCapture(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }
      setNDC(e.clientX, e.clientY);
      raycaster.setFromCamera(pointerNDC, camera);
      setCursorState(
        raycaster.intersectObjects(interactiveTargets, true).length > 0
          ? "grab"
          : "default",
      );

      // Snap targetFlip to whichever face (REST_YAW or Math.PI + REST_YAW) is closer
      const normalized = ((cardYaw % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      const isBackCloser = normalized > Math.PI * 0.5 && normalized < Math.PI * 1.5;
      const nextTarget = isBackCloser ? Math.PI + REST_YAW : REST_YAW;
      const wasFlipped = Math.round((targetFlip - REST_YAW) / Math.PI) % 2 !== 0;
      const nowFlipped = isBackCloser;
      targetFlip = nextTarget;
      // Normalize cardYaw near targetFlip so it takes shortest path
      cardYaw = normalized > Math.PI ? normalized - Math.PI * 2 : normalized;
      if (nowFlipped !== wasFlipped) {
        setFlipped(nowFlipped);
        window.dispatchEvent(new Event("carddesk:badge-flip"));
      }
    };

    const onDoubleClick = (e: MouseEvent) => {
      setNDC(e.clientX, e.clientY);
      raycaster.setFromCamera(pointerNDC, camera);
      const hits = raycaster.intersectObjects(interactiveTargets, true);
      if (hits.length === 0) return;
      triggerFlip(1);
    };

    const onPointerLeave = () => {
      if (!isDragging) {
        setCursorState("default");
        targetHoverX = 0;
        targetHoverY = 0;
      }
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", endDrag);
    canvas.addEventListener("pointerleave", onPointerLeave);
    canvas.addEventListener("dblclick", onDoubleClick);

    // Pause rAF when #hero is off-screen or document is hidden
    let isHeroVisible = true;
    let isDocVisible = !document.hidden;
    let rafId = 0;
    let lastTime = 0;
    let hasSignaledReady = false;
    let disposed = false;

    const heroEl = document.getElementById("hero");
    const intersectionObserver = heroEl
      ? new IntersectionObserver(
          (entries) => {
            isHeroVisible = entries[0]?.isIntersecting ?? true;
            syncLoop();
          },
          { threshold: 0.02 },
        )
      : null;
    if (heroEl && intersectionObserver) {
      intersectionObserver.observe(heroEl);
    }

    const onVisibilityChange = () => {
      isDocVisible = !document.hidden;
      syncLoop();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    const tick = (now: number) => {
      if (disposed || !isHeroVisible || !isDocVisible) {
        rafId = 0;
        return;
      }

      const rawDt = lastTime === 0 ? 1 / 60 : (now - lastTime) / 1000;
      lastTime = now;
      const dt = THREE.MathUtils.clamp(rawDt, 0.001, 1 / 30);

      updateStrapMask();

      // 1. Step 14-node Verlet rope
      rope.step(dt, dragTarget);

      // 2. Compute tip velocity & secondary card inertia
      const tipPos = rope.pos[NODE_COUNT - 1];
      tipVel.subVectors(tipPos, prevTipPos).divideScalar(Math.max(dt, 1e-4));
      prevTipPos.copy(tipPos);

      // Spring yaw toward targetFlip when not actively spinning fast
      const yawSpring = isDragging ? 2.5 : 32;
      const yawDamp = isDragging ? 0.94 : 0.88;
      yawVel += (targetFlip - cardYaw) * yawSpring * dt;
      yawVel *= yawDamp;
      cardYaw += yawVel * dt;

      // Secondary pitch & roll from tip velocity
      const targetRoll = THREE.MathUtils.clamp(-tipVel.x * 0.045, -0.16, 0.16);
      const targetPitch = THREE.MathUtils.clamp(tipVel.y * 0.03, -0.25, 0.25);
      secRollVel += (targetRoll - secRoll) * 42 * dt;
      secRollVel *= 0.86;
      secRoll += secRollVel * dt;

      secPitchVel += (targetPitch - secPitch) * 42 * dt;
      secPitchVel *= 0.86;
      secPitch += secPitchVel * dt;

      hoverTiltX = THREE.MathUtils.lerp(hoverTiltX, targetHoverX, 0.1);
      hoverTiltY = THREE.MathUtils.lerp(hoverTiltY, targetHoverY, 0.1);

      // 3. Update volumetric V-folded ribbon geometry
      ribbon.update(rope.pos, cardYaw);

      // 4. Align hardwareRig tangentially to bottom lanyard segment + secondary inertia
      segDir.subVectors(tipPos, rope.pos[NODE_COUNT - 2]).normalize();
      if (segDir.y > 0.85) {
        segDir.y = 0.85;
        segDir.normalize();
      }
      rigBaseQuat.setFromUnitVectors(downVec, segDir);
      rig.hardwareRig.position.copy(tipPos);
      rig.hardwareRig.quaternion.copy(rigBaseQuat);

      // Apply yaw + hover tilt + secondary inertia on cardPivot
      euler.set(
        secPitch + (isDragging ? 0 : hoverTiltX),
        cardYaw + (isDragging ? 0 : hoverTiltY),
        secRoll,
        "YXZ",
      );
      cardQuat.setFromEuler(euler);
      rig.cardPivot.quaternion.copy(cardQuat);

      renderer.render(scene, camera);

      if (!hasSignaledReady) {
        hasSignaledReady = true;
        onReadyRef.current?.();
      }

      rafId = requestAnimationFrame(tick);
    };

    const syncLoop = () => {
      if (disposed) return;
      if (isHeroVisible && isDocVisible && rafId === 0) {
        lastTime = 0;
        rafId = requestAnimationFrame(tick);
      } else if ((!isHeroVisible || !isDocVisible) && rafId !== 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    syncLoop();

    return () => {
      disposed = true;
      if (rafId !== 0) cancelAnimationFrame(rafId);
      intersectionObserver?.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      themeObserver.disconnect();
      resizeObserver.disconnect();

      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", endDrag);
      canvas.removeEventListener("pointercancel", endDrag);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      canvas.removeEventListener("dblclick", onDoubleClick);

      ribbon.dispose();
      rig.dispose();
      lanyardMat.dispose();
      lanyardTex.dispose();
      cardTex.dispose();
      chipTex.dispose();
      shadowWallGeo.dispose();
      shadowWallMat.dispose();
      envRT.dispose();
      renderer.dispose();
      if (canvas.parentElement === host) {
        host.removeChild(canvas);
      }
    };
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      flipTriggerRef.current?.(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      nudgeTriggerRef.current?.(-1, 0);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      nudgeTriggerRef.current?.(1, 0);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      nudgeTriggerRef.current?.(0, 1);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      nudgeTriggerRef.current?.(0, -1);
    }
  };

  return (
    <div
      ref={hostRef}
      className="hw-badge-3d"
      role="group"
      tabIndex={0}
      data-flipped={flipped ? "true" : "false"}
      aria-label="Interactive 3D ID badge: Priyansu Pattanaik, AI Engineer. Drag to move or spin, double-click or press Enter to flip."
      onKeyDown={handleKeyDown}
      style={{ cursor: cursorState }}
    />
  );
}
