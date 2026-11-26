const MAX_TILT = 14;
const SPRING = 16;
const SAMPLE_TIMEOUT = 1500;

type OrientationAPI = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<string>;
};

function screenAngle() {
  const value = window.screen.orientation?.angle ?? Number(window.orientation ?? 0);
  return ((value % 360) + 360) % 360;
}

function limit(value: number) {
  return Math.abs(value) < 0.5 ? 0 : Math.max(-MAX_TILT, Math.min(MAX_TILT, value));
}

export function startGyroBadge(drag: HTMLElement, drop: HTMLElement) {
  const api = window.DeviceOrientationEvent as OrientationAPI | undefined;
  if (!window.isSecureContext || !api) return;

  const button = document.createElement("button");
  button.className = "gyro-toggle";
  button.type = "button";
  button.textContent = "Device tilt";
  button.setAttribute("aria-pressed", "false");
  drop.append(button);

  let disposed = false;
  let granted = !api.requestPermission;
  let pending = false;
  let enabled = false;
  let listening = false;
  let visible = false;
  let timeout = 0;
  let lastSample = 0;
  let frame = 0;
  let lastFrame = 0;
  let rotation = screenAngle();
  let neutral: { beta: number; gamma: number } | null = null;
  let targetX = 0;
  let targetY = 0;
  let x = 0;
  let y = 0;
  let vx = 0;
  let vy = 0;

  function paint() {
    drag.style.setProperty("--gyro-x", `${x.toFixed(2)}deg`);
    drag.style.setProperty("--gyro-y", `${y.toFixed(2)}deg`);
    drag.style.setProperty("--gx", (x / MAX_TILT).toFixed(3));
    drag.style.setProperty("--gy", (y / MAX_TILT).toFixed(3));
    drag.style.setProperty("--glare-x", `${(50 - y * 2).toFixed(1)}%`);
    drag.style.setProperty("--glare-y", `${(20 + x * 2).toFixed(1)}%`);
  }

  function reset() {
    cancelAnimationFrame(frame);
    frame = 0;
    neutral = null;
    x = y = vx = vy = targetX = targetY = 0;
    for (const property of ["--gyro-x", "--gyro-y", "--gx", "--gy", "--glare-x", "--glare-y"]) {
      drag.style.removeProperty(property);
    }
  }

  function step(now: number) {
    frame = 0;
    const dt = Math.min(0.032, (now - lastFrame) / 1000);
    lastFrame = now;
    vx += (SPRING * SPRING * (targetX - x) - 2 * SPRING * vx) * dt;
    vy += (SPRING * SPRING * (targetY - y) - 2 * SPRING * vy) * dt;
    x += vx * dt;
    y += vy * dt;
    if (Math.hypot(targetX - x, targetY - y, vx, vy) < 0.08) {
      x = targetX;
      y = targetY;
      vx = vy = 0;
    } else {
      frame = requestAnimationFrame(step);
    }
    paint();
  }

  function onOrientation({ beta, gamma }: DeviceOrientationEvent) {
    if (!listening || !enabled || document.hidden) return;
    if (beta === null || gamma === null || !Number.isFinite(beta) || !Number.isFinite(gamma)) return;
    lastSample = performance.now();
    if (!neutral) {
      neutral = { beta, gamma };
      return;
    }

    const pitch = ((beta - neutral.beta + 540) % 360) - 180;
    const roll = gamma - neutral.gamma;
    const radians = rotation * Math.PI / 180;
    const nextX = limit(pitch * Math.cos(radians) + roll * Math.sin(radians));
    const nextY = limit(pitch * Math.sin(radians) - roll * Math.cos(radians));
    if (nextX === targetX && nextY === targetY) return;
    targetX = nextX;
    targetY = nextY;
    if (!frame) {
      lastFrame = performance.now();
      frame = requestAnimationFrame(step);
    }
  }

  function checkSamples() {
    const remaining = SAMPLE_TIMEOUT - (performance.now() - lastSample);
    if (remaining <= 0) setEnabled(false, "Tilt unavailable");
    else timeout = window.setTimeout(checkSamples, remaining);
  }

  function syncListener() {
    const shouldListen = enabled && visible && !document.hidden;
    if (shouldListen === listening) return;
    listening = shouldListen;
    if (listening) {
      rotation = screenAngle();
      lastSample = performance.now();
      window.addEventListener("deviceorientation", onOrientation, { passive: true });
      timeout = window.setTimeout(checkSamples, SAMPLE_TIMEOUT);
    } else {
      window.removeEventListener("deviceorientation", onOrientation);
      window.clearTimeout(timeout);
      reset();
    }
  }

  function setEnabled(value: boolean, label = "Device tilt") {
    enabled = value;
    button.textContent = label;
    button.setAttribute("aria-pressed", String(value));
    if (value) drop.dataset.gyro = "on";
    else delete drop.dataset.gyro;
    syncListener();
  }

  async function toggle() {
    if (pending) return;
    if (enabled || granted) {
      setEnabled(!enabled);
      return;
    }

    pending = true;
    button.disabled = true;
    button.setAttribute("aria-busy", "true");
    let result: string | undefined;
    try {
      result = await api?.requestPermission?.();
    } catch {
      result = "denied";
    } finally {
      pending = false;
      button.disabled = false;
      button.removeAttribute("aria-busy");
    }
    if (disposed) return;
    granted = result === "granted";
    setEnabled(granted, granted ? "Device tilt" : "Tilt unavailable");
  }

  function onScreenChange() {
    const angle = screenAngle();
    if (rotation === angle) return;
    rotation = angle;
    reset();
    lastSample = performance.now();
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncListener();
  });
  observer.observe(drag);
  button.addEventListener("click", toggle);
  document.addEventListener("visibilitychange", syncListener);
  window.screen.orientation?.addEventListener("change", onScreenChange);
  window.addEventListener("orientationchange", onScreenChange);

  return () => {
    disposed = true;
    setEnabled(false);
    observer.disconnect();
    button.remove();
    document.removeEventListener("visibilitychange", syncListener);
    window.screen.orientation?.removeEventListener("change", onScreenChange);
    window.removeEventListener("orientationchange", onScreenChange);
  };
}
