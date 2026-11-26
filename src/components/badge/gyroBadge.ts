/**
 * Mobile-only tilt. Desktop hover tilt stays in enhanceBadge.
 * Touch fallback: vertical movement scrolls (touch-action: pan-y). A drag that
 * travels farther sideways than up/down, past 10px, tilts the card and springs
 * home on release. No double-tap recalibrate: the 4s recenter covers drift,
 * and a second tap would fight the existing press handler.
 */

const MAX = 14;
const FILTER = 0.16;
const TAU = 4;
const OMEGA = 16;

type OrientCtor = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<string>;
};

function orientCtor() {
  return DeviceOrientationEvent as OrientCtor;
}

function reduced() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function coarse() {
  return window.matchMedia("(pointer: coarse)").matches;
}

function lowEnd() {
  const cores = navigator.hardwareConcurrency ?? 8;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  return cores <= 4 || mem <= 4;
}

function angle() {
  const value = window.screen?.orientation?.angle ?? 0;
  const n = ((value % 360) + 360) % 360;
  return n === 90 || n === 180 || n === 270 ? n : 0;
}

function mapAxes(beta: number, gamma: number, orient: number) {
  if (orient === 90) return { x: gamma, y: beta };
  if (orient === 180) return { x: -beta, y: gamma };
  if (orient === 270) return { x: -gamma, y: -beta };
  return { x: beta, y: -gamma };
}

function dead(value: number) {
  return Math.abs(value) < 0.5 ? 0 : value;
}

function softClamp(value: number) {
  const sign = Math.sign(value);
  const abs = Math.abs(value);
  const knee = MAX * 0.75;
  if (abs <= knee) return value;
  const t = Math.min(1, (abs - knee) / (MAX - knee));
  return sign * Math.min(MAX, knee + (MAX - knee) * (1 - (1 - t) * (1 - t)));
}

function needsPermission() {
  return typeof DeviceOrientationEvent !== "undefined" && typeof orientCtor().requestPermission === "function";
}

export function startGyroBadge() {
  const dragEl = document.querySelector<HTMLElement>("[data-badge]");
  const dropEl = document.querySelector<HTMLElement>(".badge-drop");
  if (!dragEl || !dropEl || !coarse() || reduced()) return () => undefined;
  const drag = dragEl;
  const drop = dropEl;

  const sheen = drag.querySelector<HTMLElement>(".badge-sheen");
  const lite = lowEnd();
  if (lite) drop.dataset.gyroLite = "1";

  let enabled = false;
  let listening = false;
  let raf = 0;
  let frames = 0;
  let visible = false;
  let hidden = document.hidden;
  let calibrated = false;
  let stable = 0;
  let neutralX = 0;
  let neutralY = 0;
  let lastSampleX = 0;
  let lastSampleY = 0;
  let filtX = 0;
  let filtY = 0;
  let targetX = 0;
  let targetY = 0;
  let x = 0;
  let y = 0;
  let vx = 0;
  let vy = 0;
  let last = 0;
  let fallback = false;
  let asked = false;
  let pointerId: number | null = null;
  let startX = 0;
  let startY = 0;
  let dragging = false;
  let orient = angle();
  let nullTimer = 0;

  const controls = document.createElement("div");
  controls.className = "gyro-controls";
  const enable = document.createElement("button");
  enable.type = "button";
  enable.className = "gyro-enable";
  enable.textContent = "Enable tilt";
  enable.setAttribute("aria-label", "Enable tilt");
  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "gyro-toggle";
  toggle.textContent = "Tilt";
  toggle.setAttribute("aria-label", "Tilt");
  toggle.setAttribute("aria-pressed", "false");
  toggle.hidden = true;
  controls.append(enable, toggle);
  drop.append(controls);

  const mark = (name: string, value: string | null) => {
    if (value === null) delete drop.dataset[name];
    else drop.dataset[name] = value;
  };

  function shouldLoop() {
    return visible && !hidden && !reduced() && (enabled || fallback);
  }

  function apply() {
    const nx = (x / MAX).toFixed(3);
    const ny = (y / MAX).toFixed(3);
    drag!.style.setProperty("--tilt-x", `${x.toFixed(2)}deg`);
    drag!.style.setProperty("--tilt-y", `${y.toFixed(2)}deg`);
    drag!.style.setProperty("--gx", nx);
    drag!.style.setProperty("--gy", ny);
    drag!.style.setProperty("--glare-x", `${(50 - y * 2).toFixed(1)}%`);
    drag!.style.setProperty("--glare-y", `${(20 + x * 2).toFixed(1)}%`);
    if (sheen && !lite) sheen.style.opacity = `${(0.2 + Math.min(1, Math.hypot(x, y) / MAX) * 0.18).toFixed(3)}`;
    frames += 1;
    (drag as HTMLElement & { gyroFrames?: number }).gyroFrames = frames;
    if (Math.hypot(x, y) > 0.4 || Math.hypot(targetX, targetY) > 0.4) mark("gyroActive", "1");
    else delete drop.dataset.gyroActive;
  }

  function kick() {
    if (raf || !shouldLoop()) return;
    last = performance.now();
    raf = requestAnimationFrame(step);
    mark("gyroRaf", "1");
  }

  function stopLoop() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    delete drop.dataset.gyroRaf;
  }

  function step(now: number) {
    raf = 0;
    if (!shouldLoop()) {
      delete drop.dataset.gyroRaf;
      return;
    }
    const dt = Math.min(0.032, Math.max(0.001, (now - last) / 1000));
    last = now;
    const ax = OMEGA * OMEGA * (targetX - x) - 2 * OMEGA * vx;
    const ay = OMEGA * OMEGA * (targetY - y) - 2 * OMEGA * vy;
    vx += ax * dt;
    vy += ay * dt;
    x += vx * dt;
    y += vy * dt;
    apply();
    const settled = Math.hypot(targetX - x, targetY - y) < 0.08 && Math.hypot(vx, vy) < 0.08;
    if (!settled || dragging) {
      raf = requestAnimationFrame(step);
      mark("gyroRaf", "1");
    } else {
      delete drop.dataset.gyroRaf;
    }
  }

  function setTarget(nextX: number, nextY: number) {
    targetX = softClamp(dead(nextX));
    targetY = softClamp(dead(nextY));
    kick();
  }

  function onOrientation(event: DeviceOrientationEvent) {
    if (!enabled || fallback) return;
    if (event.beta == null || event.gamma == null || Number.isNaN(event.beta) || Number.isNaN(event.gamma)) {
      if (!calibrated && !nullTimer) {
        nullTimer = window.setTimeout(() => {
          if (!calibrated) armFallback();
        }, 1200);
      }
      return;
    }
    if (nullTimer) {
      window.clearTimeout(nullTimer);
      nullTimer = 0;
    }
    const mapped = mapAxes(event.beta, event.gamma, orient);
    if (!calibrated) {
      if (stable > 0 && Math.hypot(mapped.x - lastSampleX, mapped.y - lastSampleY) < 1.2) {
        stable += 1;
        neutralX += mapped.x;
        neutralY += mapped.y;
      } else {
        stable = 1;
        neutralX = mapped.x;
        neutralY = mapped.y;
      }
      lastSampleX = mapped.x;
      lastSampleY = mapped.y;
      if (stable >= 6) {
        neutralX /= stable;
        neutralY /= stable;
        calibrated = true;
      }
      return;
    }
    const k = 1 - Math.exp(-0.016 / TAU);
    neutralX += (mapped.x - neutralX) * k;
    neutralY += (mapped.y - neutralY) * k;
    const relX = mapped.x - neutralX;
    const relY = mapped.y - neutralY;
    filtX += FILTER * (relX - filtX);
    filtY += FILTER * (relY - filtY);
    setTarget(filtX, filtY);
  }

  function addListener() {
    if (listening) return;
    window.addEventListener("deviceorientation", onOrientation, { passive: true });
    listening = true;
    mark("gyroListening", "1");
  }

  function removeListener() {
    if (!listening) return;
    window.removeEventListener("deviceorientation", onOrientation);
    listening = false;
    delete drop.dataset.gyroListening;
  }

  function showToggle(on: boolean) {
    enable.hidden = true;
    toggle.hidden = false;
    toggle.setAttribute("aria-pressed", on ? "true" : "false");
  }

  function enableGyro() {
    enabled = true;
    fallback = false;
    delete drag.dataset.gyroOwn;
    mark("gyro", "on");
    showToggle(true);
    addListener();
    kick();
  }

  function disableGyro() {
    enabled = false;
    removeListener();
    targetX = 0;
    targetY = 0;
    x = 0;
    y = 0;
    vx = 0;
    vy = 0;
    stopLoop();
    apply();
    mark("gyro", "off");
    toggle.setAttribute("aria-pressed", "false");
  }

  function armFallback() {
    enabled = false;
    fallback = true;
    asked = true;
    removeListener();
    enable.hidden = true;
    toggle.hidden = true;
    drag.dataset.gyroOwn = "true";
    mark("gyro", "fallback");
  }

  function askPermission() {
    if (asked || !needsPermission()) return;
    asked = true;
    let pending: Promise<string>;
    try {
      pending = orientCtor().requestPermission!();
    } catch {
      armFallback();
      return;
    }
    pending.then(
      (state) => {
        if (state === "granted") enableGyro();
        else armFallback();
      },
      () => armFallback(),
    );
  }

  function onEnableClick(event: MouseEvent) {
    event.preventDefault();
    askPermission();
  }

  function onBadgeClick() {
    if (needsPermission() && !asked) askPermission();
  }

  function onToggle() {
    if (toggle.getAttribute("aria-pressed") === "true") disableGyro();
    else enableGyro();
  }

  function onPointerDown(event: PointerEvent) {
    if (!fallback || reduced()) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    pointerId = event.pointerId;
    startX = event.clientX;
    startY = event.clientY;
    dragging = false;
  }

  function onPointerMove(event: PointerEvent) {
    if (!fallback || event.pointerId !== pointerId) return;
    const dx = event.clientX - startX;
    const dy = event.clientY - startY;
    if (!dragging) {
      if (Math.hypot(dx, dy) < 10) return;
      if (Math.abs(dy) >= Math.abs(dx)) {
        pointerId = null;
        return;
      }
      dragging = true;
      if (!drag.hasPointerCapture(event.pointerId)) {
        try {
          drag.setPointerCapture(event.pointerId);
        } catch {
          /* synthetic pointers */
        }
      }
    }
    const box = drag.getBoundingClientRect();
    const px = Math.max(-0.5, Math.min(0.5, (event.clientX - box.left) / box.width - 0.5));
    const py = Math.max(-0.5, Math.min(0.5, (event.clientY - box.top) / box.height - 0.5));
    setTarget(py * 2 * MAX, -px * 2 * MAX);
  }

  function onPointerUp(event: PointerEvent) {
    if (event.pointerId !== pointerId) return;
    if (drag.hasPointerCapture(event.pointerId)) {
      try {
        drag.releasePointerCapture(event.pointerId);
      } catch {
        /* already released */
      }
    }
    pointerId = null;
    dragging = false;
    if (fallback) setTarget(0, 0);
  }

  function onVisibility() {
    hidden = document.hidden;
    if (hidden) stopLoop();
    else if (enabled) kick();
  }

  function onOrient() {
    orient = angle();
  }

  const io = new IntersectionObserver((entries) => {
    visible = entries.some((entry) => entry.isIntersecting);
    if (!visible) stopLoop();
    else if (enabled) kick();
    if (visible && !needsPermission() && !asked && !fallback) {
      asked = true;
      enableGyro();
    }
  });
  io.observe(drop);

  if (needsPermission()) {
    enable.hidden = false;
    mark("gyro", "ios");
  } else {
    enable.hidden = true;
    mark("gyro", "wait");
  }

  enable.addEventListener("click", onEnableClick);
  toggle.addEventListener("click", onToggle);
  drag.addEventListener("click", onBadgeClick);
  drag.addEventListener("pointerdown", onPointerDown);
  drag.addEventListener("pointermove", onPointerMove);
  drag.addEventListener("pointerup", onPointerUp);
  drag.addEventListener("pointercancel", onPointerUp);
  document.addEventListener("visibilitychange", onVisibility);
  window.screen?.orientation?.addEventListener("change", onOrient);
  window.addEventListener("orientationchange", onOrient);

  return () => {
    stopLoop();
    removeListener();
    if (nullTimer) window.clearTimeout(nullTimer);
    io.disconnect();
    enable.removeEventListener("click", onEnableClick);
    toggle.removeEventListener("click", onToggle);
    drag.removeEventListener("click", onBadgeClick);
    drag.removeEventListener("pointerdown", onPointerDown);
    drag.removeEventListener("pointermove", onPointerMove);
    drag.removeEventListener("pointerup", onPointerUp);
    drag.removeEventListener("pointercancel", onPointerUp);
    document.removeEventListener("visibilitychange", onVisibility);
    window.screen?.orientation?.removeEventListener("change", onOrient);
    window.removeEventListener("orientationchange", onOrient);
    controls.remove();
    delete drag.dataset.gyroOwn;
    drag.style.removeProperty("--tilt-x");
    drag.style.removeProperty("--tilt-y");
    drag.style.removeProperty("--gx");
    drag.style.removeProperty("--gy");
    drag.style.removeProperty("--glare-x");
    drag.style.removeProperty("--glare-y");
    delete drop.dataset.gyro;
    delete drop.dataset.gyroLite;
    delete drop.dataset.gyroActive;
    delete drop.dataset.gyroRaf;
    delete drop.dataset.gyroListening;
  };
}
