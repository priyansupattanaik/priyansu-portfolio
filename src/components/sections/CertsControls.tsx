"use client";

import { useEffect, useRef, useState } from "react";
import { carouselLabel, carouselTransition, type CarouselEvent, type CarouselState, type HoldReason } from "@/lib/machines/carousel";

const SPEED = 40; // px per second, constant while running
const EASE_S = 0.04; // snappy ease-in/out so hover and release feel crisp
const RESUME_MS = 2500;

function Arrow({ dir }: { dir: "prev" | "next" }) {
  return (
    <svg viewBox="0 0 18 18" aria-hidden="true" focusable="false">
      <path
        d={dir === "prev" ? "M11 3 5 9l6 6" : "M7 3l6 6-6 6"}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CertsControls({ target }: { target: string }) {
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const moveRef = useRef<(dir: 1 | -1) => void>(() => undefined);

  useEffect(() => {
    const el = document.getElementById(target);
    if (!el) return;
    const reduceQ = window.matchMedia("(prefers-reduced-motion: reduce)");
    const originals = [...el.querySelectorAll<HTMLElement>(":scope > .cert-item")];
    let clones: HTMLElement[] = [];
    let loopW = 0;
    let pos = 0;
    let frame = 0;
    let last = 0;
    let readId = 0;
    let noWrapUntil = 0;
    let holdTimer = 0;
    let vel = 0;
    let writing = false;
    let handsOff = false;
    let handsTimer = 0;
    let touching = false;
    let pointerFocus = false;
    let dragging = false;
    let dragPointerId = -1;
    let dragStartX = 0;
    let dragStartScroll = 0;
    let dragMoved = 0;
    let lastDragX = 0;
    let lastDragT = 0;
    let dragVx = 0;
    let momentumFrame = 0;
    let lastMomentumT = 0;
    let suppressClickUntil = 0;
    let interactFrom: "wheel" | "arrow" | null = null;
    let state: CarouselState = { kind: "static" };

    const auto = () => clones.length > 0;

    const measureLoop = () => {
      loopW = auto() && originals[0] ? clones[0].offsetLeft - originals[0].offsetLeft : 0;
    };

    const addClones = () => {
      if (clones.length || reduceQ.matches || originals.length < 2) return false;
      clones = originals.map((li) => {
        const copy = li.cloneNode(true) as HTMLElement;
        copy.setAttribute("aria-hidden", "true");
        copy.setAttribute("data-clone", "");
        copy.inert = true;
        copy.querySelectorAll("a").forEach((a) => a.setAttribute("tabindex", "-1"));
        el.appendChild(copy);
        return copy;
      });
      el.dataset.auto = "on";
      el.style.scrollBehavior = "auto";
      measureLoop();
      pos = el.scrollLeft;
      return true;
    };

    const removeClones = () => {
      clones.forEach((c) => c.remove());
      clones = [];
      loopW = 0;
      delete el.dataset.auto;
      el.style.scrollBehavior = "";
      el.style.removeProperty("--cert-frac");
    };

    const wrap = () => {
      if (!loopW || performance.now() < noWrapUntil) return;
      if (el.scrollLeft >= loopW) {
        el.scrollTo({ left: el.scrollLeft - loopW, behavior: "instant" });
      }
      pos = el.scrollLeft;
    };

    const syncFade = () => {
      const max = Math.max(0, el.scrollWidth - el.clientWidth);
      const left = el.scrollLeft;
      const fadeLeft = left > 8 ? "true" : "false";
      const fadeRight = left < max - 8 ? "true" : "false";
      if (el.dataset.fadeLeft !== fadeLeft) el.dataset.fadeLeft = fadeLeft;
      if (el.dataset.fadeRight !== fadeRight) el.dataset.fadeRight = fadeRight;
    };
    const read = () => {
      readId = 0;
      const max = el.scrollWidth - el.clientWidth;
      setAtStart(!auto() && el.scrollLeft <= 2);
      setAtEnd(!auto() && el.scrollLeft >= max - 2);
      syncFade();
    };
    const queueRead = () => {
      if (!readId) readId = requestAnimationFrame(read);
    };

    const paint = () => {
      const whole = Math.floor(pos);
      const frac = pos - whole;
      writing = true;
      if (el.scrollLeft !== whole) el.scrollLeft = whole;
      el.style.setProperty("--cert-frac", `${-frac}px`);
      writing = false;
      syncFade();
    };
    // Loop only while running, or for the short ease-out after interact.
    // Hover, off-screen, hidden, touch, and keyboard focus stop immediately.
    const hardStop = (s: CarouselState) =>
      s.kind === "static" || (s.kind === "paused" && s.holds.some((h) => h === "hover" || h === "offscreen" || h === "tab" || h === "touch" || h === "focus"));
    const tick = (now: number) => {
      frame = 0;
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      if (!writing && Math.abs(el.scrollLeft - Math.floor(pos)) > 8) {
        pos = el.scrollLeft;
        el.style.setProperty("--cert-frac", "0px");
      }
      if (handsOff) {
        pos = el.scrollLeft;
        return;
      }
      const target = state.kind === "running" ? SPEED : 0;
      vel += (target - vel) * (1 - Math.exp(-dt / EASE_S));
      if (target === 0 && vel < 0.4) vel = 0;
      if (vel !== 0) {
        pos += vel * dt;
        if (loopW) {
          if (pos >= loopW) pos -= loopW;
          else if (pos < 0) pos += loopW;
        }
        paint();
      }
      if (state.kind === "running" || vel > 0) frame = requestAnimationFrame(tick);
    };
    const start = () => {
      if (frame || handsOff) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    const stop = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      vel = 0;
    };
    const syncLoop = () => {
      if (hardStop(state)) {
        stop();
        return;
      }
      if (state.kind === "running" || vel > 0.4) start();
      else stop();
    };

    const send = (event: CarouselEvent) => {
      const next = carouselTransition(state, event);
      if (next === state) return;
      state = next;
      el.dataset.state = carouselLabel(state);
      if (state.kind === "paused") el.dataset.holds = state.holds.join(" ");
      else delete el.dataset.holds;
      syncLoop();
    };

    const holdFor = (ms: number, source: "wheel" | "arrow") => {
      window.clearTimeout(holdTimer);
      interactFrom = source;
      send({ type: "hold", reason: "interact" });
      holdTimer = window.setTimeout(() => {
        interactFrom = null;
        send({ type: "release", reason: "interact" });
      }, ms);
    };
    const toggle = (reason: HoldReason, on: boolean) => send({ type: on ? "hold" : "release", reason });

    moveRef.current = (dir: 1 | -1) => {
      vel = 0;
      handsOff = true;
      holdFor(RESUME_MS, "arrow");
      const item = originals[0];
      const gap = Number.parseFloat(getComputedStyle(el).columnGap) || 0;
      const stepPx = item ? item.offsetWidth + gap : el.clientWidth * 0.8;
      const perView = Math.max(1, Math.floor((el.clientWidth + gap) / stepPx));
      let left = el.scrollLeft + dir * stepPx * perView;
      if (loopW && left < 0) {
        // jump forward one identical loop first so "previous" wraps seamlessly
        noWrapUntil = performance.now() + 1200;
        el.scrollTo({ left: el.scrollLeft + loopW, behavior: "instant" });
        left += loopW;
      }
      el.scrollTo({ left, behavior: reduceQ.matches ? "instant" : "smooth" });
      window.clearTimeout(handsTimer);
      handsTimer = window.setTimeout(() => {
        if (!handsOff) return;
        handsOff = false;
        pos = el.scrollLeft;
        el.style.removeProperty("--cert-frac");
      }, 900);
    };

    const onEnter = (e: PointerEvent) => {
      if (e.pointerType === "mouse") toggle("hover", true);
    };
    const onOver = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (e.target instanceof HTMLElement && (e.target === el || e.target.closest(".cert-item, a"))) {
        toggle("hover", true);
      }
    };
    const onLeave = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      toggle("hover", false);
      // A wheel hold must not keep the row parked after the pointer has left.
      if (interactFrom === "wheel") {
        window.clearTimeout(holdTimer);
        interactFrom = null;
        send({ type: "release", reason: "interact" });
      }
    };
    const stopMomentum = () => {
      if (momentumFrame) cancelAnimationFrame(momentumFrame);
      momentumFrame = 0;
      dragVx = 0;
      el.style.setProperty("--cert-tilt", "0deg");
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse") {
        pointerFocus = true;
        if (e.button !== 0 || dragging) return;
        stopMomentum();
        dragging = true;
        dragPointerId = e.pointerId;
        dragStartX = e.clientX;
        dragStartScroll = el.scrollLeft;
        pos = el.scrollLeft;
        dragMoved = 0;
        lastDragX = e.clientX;
        lastDragT = performance.now();
        dragVx = 0;
        handsOff = true;
        vel = 0;
        el.dataset.dragging = "true";
        send({ type: "hold", reason: "interact" });
        el.setPointerCapture(e.pointerId);
        return;
      }
      touching = true;
      toggle("touch", true);
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging || e.pointerId !== dragPointerId) return;
      const dx = e.clientX - dragStartX;
      dragMoved = Math.max(dragMoved, Math.abs(dx));
      pos = dragStartScroll - dx;
      if (loopW) {
        while (pos >= loopW) pos -= loopW;
        while (pos < 0) pos += loopW;
      }
      paint();
      const now = performance.now();
      const dt = Math.max(0.004, (now - lastDragT) / 1000);
      const instVx = (lastDragX - e.clientX) / dt;
      dragVx = dragVx * 0.4 + instVx * 0.6;
      lastDragX = e.clientX;
      lastDragT = now;
      const tilt = reduceQ.matches ? 0 : Math.max(-2, Math.min(2, -dragVx * 0.00133));
      el.style.setProperty("--cert-tilt", `${tilt.toFixed(2)}deg`);
    };
    const onUp = (e: PointerEvent) => {
      pointerFocus = false;
      if (dragging && e.pointerId === dragPointerId) {
        dragging = false;
        dragPointerId = -1;
        delete el.dataset.dragging;
        if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
        if (dragMoved > 6) suppressClickUntil = performance.now() + 250;
        if (!reduceQ.matches && Math.abs(dragVx) > 36) {
          lastMomentumT = performance.now();
          const stepMomentum = (now: number) => {
            momentumFrame = 0;
            const dt = Math.min(0.05, Math.max(0.001, (now - lastMomentumT) / 1000));
            lastMomentumT = now;
            pos += dragVx * dt;
            dragVx *= Math.exp(-5 * dt);
            if (loopW) {
              while (pos >= loopW) pos -= loopW;
              while (pos < 0) pos += loopW;
            }
            paint();
            const tilt = Math.max(-2, Math.min(2, -dragVx * 0.00133));
            el.style.setProperty("--cert-tilt", `${tilt.toFixed(2)}deg`);
            if (Math.abs(dragVx) >= 24) {
              momentumFrame = requestAnimationFrame(stepMomentum);
            } else {
              dragVx = 0;
              el.style.setProperty("--cert-tilt", "0deg");
              handsOff = false;
              holdFor(RESUME_MS, "arrow");
            }
          };
          momentumFrame = requestAnimationFrame(stepMomentum);
        } else {
          el.style.setProperty("--cert-tilt", "0deg");
          handsOff = false;
          holdFor(RESUME_MS, "arrow");
        }
        return;
      }
      if (!touching) return;
      touching = false;
      holdFor(RESUME_MS, "arrow");
      toggle("touch", false);
    };
    const onClickCapture = (e: MouseEvent) => {
      if (performance.now() < suppressClickUntil) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    const onDragStart = (e: DragEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest(".cert-card")) e.preventDefault();
    };
    const onFocusIn = () => {
      if (pointerFocus) return;
      toggle("focus", true);
    };
    const onFocusOut = (e: FocusEvent) => {
      if (!el.contains(e.relatedTarget as Node | null)) toggle("focus", false);
    };
    const onWheel = () => holdFor(RESUME_MS, "wheel");
    const onScroll = () => {
      if (el.scrollLeft <= 8 && el.dataset.fadeLeft !== "false") el.dataset.fadeLeft = "false";
      if (writing) return;
      // Ignore the integer step we just wrote. A real swipe or arrow move is much larger.
      if (Math.abs(el.scrollLeft - Math.floor(pos)) <= 1) return;
      pos = el.scrollLeft;
      el.style.setProperty("--cert-frac", "0px");
      queueRead();
    };
    const onScrollEnd = () => {
      wrap();
      if (!handsOff) return;
      handsOff = false;
      pos = el.scrollLeft;
      el.style.removeProperty("--cert-frac");
    };
    const onTab = () => toggle("tab", document.hidden);
    const initialHolds = (): HoldReason[] => [
      ...(document.hidden ? (["tab"] as const) : []),
      ...(el.matches(":hover") ? (["hover"] as const) : []),
      ...(el.contains(document.activeElement) ? (["focus"] as const) : []),
      "offscreen",
    ];
    const enable = () => {
      addClones();
      if (auto()) send({ type: "enable", holds: initialHolds() });
    };
    const onReduce = () => {
      if (reduceQ.matches) {
        send({ type: "disable" });
        removeClones();
      } else {
        enable();
      }
      queueRead();
    };

    el.dataset.state = "static";
    enable();
    read();
    const io = new IntersectionObserver((entries) => {
      const visible = entries.some((entry) => entry.isIntersecting);
      toggle("offscreen", !visible);
      if (visible && el.matches(":hover")) toggle("hover", true);
    });
    io.observe(el);
    const ro = new ResizeObserver(() => {
      measureLoop();
      wrap();
      queueRead();
    });
    ro.observe(el);
    el.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("scrollend", onScrollEnd);
    el.addEventListener("pointerenter", onEnter);
    el.addEventListener("pointerover", onOver);
    el.addEventListener("pointerleave", onLeave);
    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    el.addEventListener("click", onClickCapture, true);
    el.addEventListener("dragstart", onDragStart);
    el.addEventListener("touchstart", onDown as unknown as EventListener, { passive: true });
    el.addEventListener("focusin", onFocusIn);
    el.addEventListener("focusout", onFocusOut);
    el.addEventListener("wheel", onWheel, { passive: true });
    document.addEventListener("visibilitychange", onTab);
    reduceQ.addEventListener("change", onReduce);

    return () => {
      stop();
      stopMomentum();
      window.clearTimeout(holdTimer);
      window.clearTimeout(handsTimer);
      if (readId) cancelAnimationFrame(readId);
      io.disconnect();
      ro.disconnect();
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("scrollend", onScrollEnd);
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointerover", onOver);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      el.removeEventListener("click", onClickCapture, true);
      el.removeEventListener("dragstart", onDragStart);
      el.removeEventListener("touchstart", onDown as unknown as EventListener);
      el.removeEventListener("focusin", onFocusIn);
      el.removeEventListener("focusout", onFocusOut);
      el.removeEventListener("wheel", onWheel);
      document.removeEventListener("visibilitychange", onTab);
      reduceQ.removeEventListener("change", onReduce);
      removeClones();
      delete el.dataset.state;
      delete el.dataset.holds;
      delete el.dataset.dragging;
    };
  }, [target]);

  const move = (dir: 1 | -1) => moveRef.current(dir);

  return (
    <div className="certs-controls">
      <button type="button" className="cert-nav" aria-controls={target} aria-label="Previous certifications" disabled={atStart} onClick={() => move(-1)}>
        <Arrow dir="prev" />
      </button>
      <button type="button" className="cert-nav" aria-controls={target} aria-label="Next certifications" disabled={atEnd} onClick={() => move(1)}>
        <Arrow dir="next" />
      </button>
    </div>
  );
}
