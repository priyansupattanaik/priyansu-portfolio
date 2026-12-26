import { badgeHeld, badgeTransition, type BadgeEvent, type BadgePhase } from "@/lib/machines/badge";
import { triggerHaptic } from "@/lib/haptics";
import { playFlip } from "@/lib/sound";

function tokenNumber(name: string) {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const value = Number.parseFloat(raw);
  if (!Number.isFinite(value)) return 0;
  if (/rem$/i.test(raw)) return value * 16;
  return value;
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function fineHover() {
  return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

export function enhanceBadge() {
  const drag = document.querySelector<HTMLElement>("[data-badge]");
  const drop = document.querySelector<HTMLElement>(".badge-drop");
  if (!drag || !drop) return () => undefined;

  const cluster = document.querySelector<SVGSVGElement>(".hero-cluster");

  const sheens = [...drag.querySelectorAll<HTMLElement>(".badge-sheen")];
  const frontFace = drag.querySelector<HTMLElement>(".badge-front");
  const backFace = drag.querySelector<HTMLElement>(".badge-back");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let x = 0;
  let y = 0;
  let phase: BadgePhase = "idle";
  let pointerId: number | null = null;
  let pendingTouch = false;
  let holdTimer = 0;
  let startX = 0;
  let startY = 0;
  let maxTravel = 0;
  let lastTapTime = 0;
  let originX = 0;
  let originY = 0;
  let springId = 0;
  let tiltFrame = 0;
  let vx = 0;
  let vy = 0;
  let pvx = 0;
  let pvy = 0;
  let lastMoveX = 0;
  let lastMoveY = 0;
  let lastMoveTime = 0;
  let last = 0;

  // Token + layout config is read once (and refreshed on resize), never inside rAF ticks.
  const conf = {
    y: tokenNumber("--drag-y") || 120,
    div: tokenNumber("--drag-div") || 12,
    rot: tokenNumber("--drag-rot") || 8,
    stiff: tokenNumber("--spring-stiff") || 220,
    damp: tokenNumber("--spring-damp") || 18,
    x: tokenNumber("--drag-x") || 80,
  };
  let viewportW = window.innerWidth;
  let badgeW = drop.offsetWidth || 300;
  let dragXLimit = Math.max(0, Math.min(conf.x, (viewportW - badgeW) / 2 - 8));

  function limits() {
    return conf;
  }

  function dragXMax() {
    return dragXLimit;
  }

  function rotateOf(value: number) {
    const { div, rot } = limits();
    return Math.max(-rot, Math.min(rot, value / div));
  }

  function setCluster(nx: number, ny: number) {
    if (!cluster || prefersReducedMotion()) return;
    const cx = Math.max(-6, Math.min(6, nx));
    const cy = Math.max(-6, Math.min(6, ny));
    cluster.style.setProperty("--cluster-x", `${cx.toFixed(2)}px`);
    cluster.style.setProperty("--cluster-y", `${cy.toFixed(2)}px`);
  }

  function resetCluster() {
    if (!cluster) return;
    cluster.style.setProperty("--cluster-x", "0px");
    cluster.style.setProperty("--cluster-y", "0px");
  }

  function apply() {
    if (x === 0 && y === 0) drag!.style.removeProperty("transform");
    else {
      drag!.style.transform = `translate(${x}px, ${y}px) rotate(${rotateOf(x)}deg)`;
      setCluster((x / (dragXMax() || 80)) * 6, (y / (limits().y || 120)) * 6);
    }
    window.dispatchEvent(new Event("carddesk:badge-move"));
  }

  // Single writer for the badge mode; mirrors it to data-state / data-dragging.
  function send(event: BadgeEvent) {
    const next = badgeTransition(phase, event);
    if (next === phase) return;
    phase = next;
    drag!.dataset.state = phase;
    if (badgeHeld(phase)) drag!.setAttribute("data-dragging", "true");
    else drag!.removeAttribute("data-dragging");
  }

  function clamp(nx: number, ny: number) {
    const maxX = dragXMax();
    const maxY = limits().y;
    return {
      x: Math.max(-maxX, Math.min(maxX, nx)),
      y: Math.max(0, Math.min(maxY, ny)),
    };
  }

  function armLive() {
    if (prefersReducedMotion()) return;
    drop!.setAttribute("data-live", "true");
    drag!.setAttribute("data-live", "true");
  }

  function pingRope() {
    if (tiltFrame) return;
    tiltFrame = requestAnimationFrame(() => {
      tiltFrame = 0;
      window.dispatchEvent(new Event("carddesk:badge-move"));
    });
  }

  function clearTilt() {
    drag!.style.removeProperty("--tilt-x");
    drag!.style.removeProperty("--tilt-y");
    pingRope();
  }

  function disarmLive() {
    if (phase === "dragging") return;
    drop!.removeAttribute("data-live");
    drag!.removeAttribute("data-live");
    clearTilt();
    resetCluster();
    for (const s of sheens) {
      s.style.backgroundPositionX = "50%";
      s.style.backgroundPositionY = "20%";
    }
  }

  function toggleFlip() {
    const next = drag!.dataset.flipped !== "true";
    drag!.dataset.flipped = next ? "true" : "false";
    frontFace?.setAttribute("aria-hidden", next ? "true" : "false");
    backFace?.setAttribute("aria-hidden", next ? "false" : "true");
    triggerHaptic(10);
    playFlip();
    window.dispatchEvent(new Event("carddesk:badge-flip"));
  }

  function trackTilt(event: PointerEvent) {
    if (prefersReducedMotion() || !fineHover() || phase === "dragging") return;
    if (!drag!.matches(":hover")) return;
    armLive();
    const box = drag!.getBoundingClientRect();
    const px = Math.max(-0.5, Math.min(0.5, (event.clientX - box.left) / box.width - 0.5));
    const py = Math.max(-0.5, Math.min(0.5, (event.clientY - box.top) / box.height - 0.5));
    const max = tokenNumber("--badge-tilt") || 12;
    const flipped = drag!.dataset.flipped === "true";
    drag!.style.setProperty("--tilt-x", `${(py * 2 * max).toFixed(2)}deg`);
    drag!.style.setProperty("--tilt-y", `${((flipped ? px : -px) * 2 * max).toFixed(2)}deg`);
    setCluster(px * 12, py * 12);
    for (const s of sheens) {
      s.style.backgroundPositionX = `${(px + 0.5) * 100}%`;
      s.style.backgroundPositionY = `${(py + 0.5) * 100}%`;
    }
    pingRope();
  }

  function stopSpring() {
    if (springId) cancelAnimationFrame(springId);
    springId = 0;
  }

  function springHome(initVx = 0, initVy = 0) {
    stopSpring();
    vx = initVx;
    vy = initVy;
    last = performance.now();
    const { stiff, damp, y: maxY } = limits();
    const boundX = dragXMax() + 28;
    const boundY = maxY + 28;
    const step = (now: number) => {
      const elapsed = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      // Fixed 120 Hz substeps keep the spring identical at 60/120/240/360 Hz.
      const SUB = 1 / 120;
      let remaining = elapsed;
      while (remaining > 1e-6) {
        const dt = Math.min(SUB, remaining);
        remaining -= dt;
        vx += (-stiff * x - damp * vx) * dt;
        vy += (-stiff * y - damp * vy) * dt;
        x += vx * dt;
        y += vy * dt;
        if (x > boundX) { x = boundX; vx *= -0.35; }
        else if (x < -boundX) { x = -boundX; vx *= -0.35; }
        if (y > boundY) { y = boundY; vy *= -0.35; }
        else if (y < -24) { y = -24; vy *= -0.35; }
      }
      if (Math.hypot(x, y) < 0.4 && Math.hypot(vx, vy) < 0.4) {
        x = 0;
        y = 0;
        springId = 0;
        apply();
        send({ type: "settled" });
        disarmLive();
        return;
      }
      apply();
      springId = requestAnimationFrame(step);
    };
    springId = requestAnimationFrame(step);
  }

  function clearHoldTimer() {
    if (holdTimer) {
      window.clearTimeout(holdTimer);
      holdTimer = 0;
    }
  }

  function beginDrag(event: PointerEvent) {
    clearHoldTimer();
    stopSpring();
    clearTilt();
    send({ type: "pointerDown" });
    pointerId = event.pointerId;
    pvx = 0;
    pvy = 0;
    lastMoveX = event.clientX;
    lastMoveY = event.clientY;
    lastMoveTime = performance.now();
    if (event.pointerType === "touch") {
      drag!.style.touchAction = "none";
    }
    armLive();
    try {
      drag!.setPointerCapture(event.pointerId);
    } catch {
      // Ignore if pointer was already released before hold timer fired
    }
  }

  function onPointerDown(event: PointerEvent) {
    if (event.button !== 0 || pointerId !== null || !event.isPrimary) return;
    drag!.dataset.pointerFocus = "true";
    drag!.focus({ preventScroll: true });
    startX = event.clientX;
    startY = event.clientY;
    maxTravel = 0;
    if (prefersReducedMotion()) return;
    originX = x;
    originY = y;
    pointerId = event.pointerId;
    // Vertical swipe scrolls the page; horizontal pull (>= 8px) or 110ms hold grabs the badge.
    if (event.pointerType === "touch") {
      pendingTouch = true;
      clearHoldTimer();
      holdTimer = window.setTimeout(() => {
        holdTimer = 0;
        if (!pendingTouch || pointerId !== event.pointerId) return;
        pendingTouch = false;
        triggerHaptic(8);
        beginDrag(event);
      }, 110);
      return;
    }
    beginDrag(event);
    event.preventDefault();
  }

  function onPointerMove(event: PointerEvent) {
    if (event.pointerId === pointerId) {
      maxTravel = Math.max(maxTravel, Math.hypot(event.clientX - startX, event.clientY - startY));
    }
    if (pendingTouch && event.pointerId === pointerId) {
      const dx = event.clientX - startX;
      const dy = event.clientY - startY;
      if (Math.hypot(dx, dy) < 8) return;
      clearHoldTimer();
      pendingTouch = false;
      if (Math.abs(dx) <= Math.abs(dy) * 0.85) {
        pointerId = null;
        return;
      }
      beginDrag(event);
    }
    if (phase !== "dragging" || event.pointerId !== pointerId) {
      if (phase === "dragging") return;
      trackTilt(event);
      return;
    }
    const now = performance.now();
    const dt = Math.max(0.004, (now - lastMoveTime) / 1000);
    const ivx = Math.max(-1600, Math.min(1600, (event.clientX - lastMoveX) / dt));
    const ivy = Math.max(-1600, Math.min(1600, (event.clientY - lastMoveY) / dt));
    pvx = pvx * 0.55 + ivx * 0.45;
    pvy = pvy * 0.55 + ivy * 0.45;
    lastMoveX = event.clientX;
    lastMoveY = event.clientY;
    lastMoveTime = now;

    const next = clamp(originX + event.clientX - startX, originY + event.clientY - startY);
    x = next.x;
    y = next.y;

    // Subtle 3D tilt following finger during touch drag
    if (event.pointerType === "touch") {
      const maxT = 8;
      const nx = x / (dragXMax() || 80);
      const ny = (y / (limits().y || 120)) - 0.3;
      drag!.style.setProperty("--tilt-x", `${(-ny * maxT).toFixed(2)}deg`);
      drag!.style.setProperty("--tilt-y", `${(nx * maxT).toFixed(2)}deg`);
    }

    apply();
  }

  function releasePointer() {
    clearHoldTimer();
    drag!.style.removeProperty("touch-action");
    const released = pointerId;
    pointerId = null;
    if (released !== null && drag!.hasPointerCapture(released)) drag!.releasePointerCapture(released);
  }

  function onPointerUp(event: PointerEvent) {
    if (event.type === "pointerup" && maxTravel <= 8) {
      const now = performance.now();
      if (now - lastTapTime < 350) {
        lastTapTime = 0;
        toggleFlip();
      } else {
        lastTapTime = now;
      }
    }
    if (pendingTouch && event.pointerId === pointerId) {
      clearHoldTimer();
      pendingTouch = false;
      pointerId = null;
      return;
    }
    if (phase !== "dragging" || event.pointerId !== pointerId) return;
    releasePointer();
    send({ type: "pointerUp" });
    const stale = performance.now() - lastMoveTime > 65;
    springHome(stale ? 0 : pvx, stale ? 0 : pvy);
  }

  // Escape: snap home and end any drag, wherever focus is.
  function cancel() {
    clearHoldTimer();
    pendingTouch = false;
    stopSpring();
    releasePointer();
    x = 0;
    y = 0;
    pvx = 0;
    pvy = 0;
    drag!.removeAttribute("data-press");
    apply();
    send({ type: "escape" });
    disarmLive();
  }

  function onWindowKey(event: KeyboardEvent) {
    if (event.key === "Escape" && (pendingTouch || phase !== "idle") && !drag!.contains(event.target as Node | null)) cancel();
  }

  function onBlur() {
    delete drag!.dataset.pointerFocus;
    drag!.removeAttribute("data-press");
    if (phase === "nudging") {
      send({ type: "release" });
      springHome();
    }
  }

  function onMotionChange() {
    if (reducedMotion.matches) cancel();
  }

  function onPointerLeave() {
    if (pendingTouch) {
      pendingTouch = false;
      pointerId = null;
    }
    if (phase !== "dragging") disarmLive();
  }

  function onKeyDown(event: KeyboardEvent) {
    delete drag!.dataset.pointerFocus;
    if (event.key === "Enter") {
      event.preventDefault();
      drag!.setAttribute("data-press", "true");
      if (!event.repeat) toggleFlip();
    } else if (event.key === " ") {
      event.preventDefault();
      drag!.setAttribute("data-press", "true");
    }
    if (event.key === "Escape") cancel();
    if (prefersReducedMotion()) return;
    const step = event.shiftKey ? 20 : 12;
    const arrows: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    const delta = arrows[event.key];
    if (delta) {
      event.preventDefault();
      armLive();
      const next = clamp(x + delta[0], y + delta[1]);
      x = next.x;
      y = next.y;
      if (phase === "springing") stopSpring();
      send({ type: "nudge" });
      apply();
    }
  }

  function onKeyUp(event: KeyboardEvent) {
    if (event.key === "Enter") {
      drag!.removeAttribute("data-press");
    } else if (event.key === " ") {
      drag!.removeAttribute("data-press");
      toggleFlip();
    }
    if (phase === "nudging" && (event.key === "ArrowLeft" || event.key === "ArrowRight" || event.key === "ArrowUp" || event.key === "ArrowDown")) {
      send({ type: "release" });
      springHome();
    }
  }

  function onResize() {
    viewportW = window.innerWidth;
    badgeW = drop!.offsetWidth || 300;
    dragXLimit = Math.max(0, Math.min(conf.x, (viewportW - badgeW) / 2 - 8));
    const next = clamp(x, y);
    x = next.x;
    y = next.y;
    apply();
  }

  function onFlipEvent() {
    toggleFlip();
  }

  drag.dataset.state = phase;
  drag.addEventListener("pointerdown", onPointerDown);
  drag.addEventListener("pointermove", onPointerMove);
  drag.addEventListener("pointerup", onPointerUp);
  drag.addEventListener("pointercancel", onPointerUp);
  drag.addEventListener("lostpointercapture", onPointerUp);
  drag.addEventListener("pointerleave", onPointerLeave);
  drag.addEventListener("keydown", onKeyDown);
  drag.addEventListener("keyup", onKeyUp);
  drag.addEventListener("blur", onBlur);
  window.addEventListener("resize", onResize);
  window.addEventListener("blur", cancel);
  window.addEventListener("keydown", onWindowKey);
  window.addEventListener("carddesk:flip-badge", onFlipEvent);
  reducedMotion.addEventListener("change", onMotionChange);

  return () => {
    window.removeEventListener("keydown", onWindowKey);
    window.removeEventListener("carddesk:flip-badge", onFlipEvent);
    cancel();
    if (tiltFrame) cancelAnimationFrame(tiltFrame);
    drag.removeEventListener("pointerdown", onPointerDown);
    drag.removeEventListener("pointermove", onPointerMove);
    drag.removeEventListener("pointerup", onPointerUp);
    drag.removeEventListener("pointercancel", onPointerUp);
    drag.removeEventListener("lostpointercapture", onPointerUp);
    drag.removeEventListener("pointerleave", onPointerLeave);
    drag.removeEventListener("keydown", onKeyDown);
    drag.removeEventListener("keyup", onKeyUp);
    drag.removeEventListener("blur", onBlur);
    window.removeEventListener("resize", onResize);
    window.removeEventListener("blur", cancel);
    reducedMotion.removeEventListener("change", onMotionChange);
  };
}
