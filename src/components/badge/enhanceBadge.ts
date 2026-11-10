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

export function enhanceBadge() {
  const drag = document.querySelector<HTMLElement>("[data-badge]");
  const drop = document.querySelector<HTMLElement>(".badge-drop");
  if (!drag || !drop) return () => undefined;

  const sheen = drag.querySelector<HTMLElement>(".badge-sheen");
  let x = 0;
  let y = 0;
  let dragging = false;
  let startX = 0;
  let startY = 0;
  let originX = 0;
  let originY = 0;
  let springId = 0;
  let vx = 0;
  let vy = 0;
  let last = 0;

  function limits() {
    return {
      y: tokenNumber("--drag-y") || 120,
      div: tokenNumber("--drag-div") || 12,
      rot: tokenNumber("--drag-rot") || 8,
      stiff: tokenNumber("--spring-stiff") || 220,
      damp: tokenNumber("--spring-damp") || 18,
    };
  }

  function dragXMax() {
    const badgeW = drop!.offsetWidth || 300;
    const vw = window.innerWidth;
    return Math.max(0, Math.min(tokenNumber("--drag-x") || 80, (vw - badgeW) / 2 - 8));
  }

  function rotateOf(value: number) {
    const { div, rot } = limits();
    return Math.max(-rot, Math.min(rot, value / div));
  }

  function apply() {
    if (x === 0 && y === 0) drag!.style.removeProperty("transform");
    else drag!.style.transform = `translate(${x}px, ${y}px) rotate(${rotateOf(x)}deg)`;
    window.dispatchEvent(new Event("carddesk:badge-move"));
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

  function disarmLive() {
    if (dragging) return;
    drop!.removeAttribute("data-live");
    drag!.removeAttribute("data-live");
    if (sheen) {
      sheen.style.backgroundPositionX = "50%";
      sheen.style.backgroundPositionY = "20%";
    }
  }

  function stopSpring() {
    if (springId) cancelAnimationFrame(springId);
    springId = 0;
  }

  function springHome() {
    stopSpring();
    vx = 0;
    vy = 0;
    last = performance.now();
    const { stiff, damp } = limits();
    const step = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000);
      last = now;
      vx += (-stiff * x - damp * vx) * dt;
      vy += (-stiff * y - damp * vy) * dt;
      x += vx * dt;
      y += vy * dt;
      if (Math.hypot(x, y) < 0.4 && Math.hypot(vx, vy) < 0.4) {
        x = 0;
        y = 0;
        apply();
        drag!.removeAttribute("data-dragging");
        disarmLive();
        springId = 0;
        return;
      }
      apply();
      springId = requestAnimationFrame(step);
    };
    springId = requestAnimationFrame(step);
  }

  function onPointerDown(event: PointerEvent) {
    if (prefersReducedMotion()) return;
    if (event.button !== 0) return;
    stopSpring();
    dragging = true;
    armLive();
    drag!.setAttribute("data-dragging", "true");
    startX = event.clientX;
    startY = event.clientY;
    originX = x;
    originY = y;
    drag!.setPointerCapture(event.pointerId);
    event.preventDefault();
  }

  function onPointerMove(event: PointerEvent) {
    if (!dragging) {
      if (prefersReducedMotion()) return;
      if (!drag!.matches(":hover")) return;
      armLive();
      const box = drag!.getBoundingClientRect();
      const px = Math.max(-0.5, Math.min(0.5, (event.clientX - box.left) / box.width - 0.5));
      const py = Math.max(-0.5, Math.min(0.5, (event.clientY - box.top) / box.height - 0.5));
      if (sheen) {
        sheen.style.backgroundPositionX = `${(px + 0.5) * 100}%`;
        sheen.style.backgroundPositionY = `${(py + 0.5) * 100}%`;
      }
      return;
    }
    const next = clamp(originX + event.clientX - startX, originY + event.clientY - startY);
    x = next.x;
    y = next.y;
    apply();
  }

  function onPointerUp(event: PointerEvent) {
    if (!dragging) return;
    if (drag!.hasPointerCapture(event.pointerId)) drag!.releasePointerCapture(event.pointerId);
    dragging = false;
    springHome();
  }

  function onPointerLeave() {
    if (!dragging) disarmLive();
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      drag!.setAttribute("data-press", "true");
    }
    if (event.key === "Escape") {
      stopSpring();
      x = 0;
      y = 0;
      apply();
      drag!.removeAttribute("data-dragging");
      disarmLive();
    }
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
      drag!.setAttribute("data-dragging", "true");
      apply();
    }
  }

  function onKeyUp(event: KeyboardEvent) {
    if (event.key === "Enter" || event.key === " ") drag!.removeAttribute("data-press");
    if (event.key === "ArrowLeft" || event.key === "ArrowRight" || event.key === "ArrowUp" || event.key === "ArrowDown") {
      springHome();
    }
  }

  function onResize() {
    const next = clamp(x, y);
    x = next.x;
    y = next.y;
    apply();
  }

  drag.addEventListener("pointerdown", onPointerDown);
  drag.addEventListener("pointermove", onPointerMove);
  drag.addEventListener("pointerup", onPointerUp);
  drag.addEventListener("pointercancel", onPointerUp);
  drag.addEventListener("pointerleave", onPointerLeave);
  drag.addEventListener("keydown", onKeyDown);
  drag.addEventListener("keyup", onKeyUp);
  window.addEventListener("resize", onResize);

  return () => {
    stopSpring();
    drag.removeEventListener("pointerdown", onPointerDown);
    drag.removeEventListener("pointermove", onPointerMove);
    drag.removeEventListener("pointerup", onPointerUp);
    drag.removeEventListener("pointercancel", onPointerUp);
    drag.removeEventListener("pointerleave", onPointerLeave);
    drag.removeEventListener("keydown", onKeyDown);
    drag.removeEventListener("keyup", onKeyUp);
    window.removeEventListener("resize", onResize);
  };
}
