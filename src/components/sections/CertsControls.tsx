"use client";

import { useEffect, useRef, useState } from "react";
import { carouselLabel, carouselTransition, type CarouselEvent, type CarouselState, type HoldReason } from "@/lib/machines/carousel";

const SPEED = 28; // px per second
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
      measureLoop();
      pos = el.scrollLeft;
      return true;
    };

    const removeClones = () => {
      clones.forEach((c) => c.remove());
      clones = [];
      loopW = 0;
      delete el.dataset.auto;
    };

    const wrap = () => {
      if (!loopW || performance.now() < noWrapUntil) return;
      if (el.scrollLeft >= loopW) {
        el.scrollTo({ left: el.scrollLeft - loopW, behavior: "instant" });
      }
      pos = el.scrollLeft;
    };

    const read = () => {
      readId = 0;
      const max = el.scrollWidth - el.clientWidth;
      setAtStart(!auto() && el.scrollLeft <= 2);
      setAtEnd(!auto() && el.scrollLeft >= max - 2);
    };
    const queueRead = () => {
      if (!readId) readId = requestAnimationFrame(read);
    };

    // The rAF loop exists only while the machine is "running" (it used to spin
    // at 60 fps forever, even paused, off-screen or in a background tab).
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (Math.abs(el.scrollLeft - pos) > 2) pos = el.scrollLeft; // someone else scrolled
      pos += SPEED * dt;
      if (loopW && pos >= loopW) pos -= loopW;
      el.scrollTo({ left: pos, behavior: "instant" });
    };
    const start = () => {
      if (frame) return;
      pos = el.scrollLeft;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    const stop = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    };

    const send = (event: CarouselEvent) => {
      const next = carouselTransition(state, event);
      if (next === state) return;
      state = next;
      el.dataset.state = carouselLabel(state);
      if (state.kind === "paused") el.dataset.holds = state.holds.join(" ");
      else delete el.dataset.holds;
      if (state.kind === "running") start();
      else stop();
    };

    const holdFor = (ms: number) => {
      window.clearTimeout(holdTimer);
      send({ type: "hold", reason: "interact" });
      holdTimer = window.setTimeout(() => send({ type: "release", reason: "interact" }), ms);
    };
    const toggle = (reason: HoldReason, on: boolean) => send({ type: on ? "hold" : "release", reason });

    moveRef.current = (dir: 1 | -1) => {
      holdFor(RESUME_MS);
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
    };

    let touching = false;
    const onEnter = (e: PointerEvent) => {
      if (e.pointerType === "mouse") toggle("hover", true);
    };
    const onLeave = (e: PointerEvent) => {
      if (e.pointerType === "mouse") toggle("hover", false);
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse") return;
      touching = true;
      toggle("touch", true);
    };
    const onUp = () => {
      if (!touching) return;
      touching = false;
      holdFor(RESUME_MS);
      toggle("touch", false);
    };
    const onFocusIn = () => toggle("focus", true);
    const onFocusOut = (e: FocusEvent) => {
      if (!el.contains(e.relatedTarget as Node | null)) toggle("focus", false);
    };
    const onWheel = () => holdFor(RESUME_MS);
    const onScrollEnd = () => wrap();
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
      toggle("offscreen", !entries.some((entry) => entry.isIntersecting));
    });
    io.observe(el);
    const ro = new ResizeObserver(() => {
      measureLoop();
      wrap();
      queueRead();
    });
    ro.observe(el);
    el.addEventListener("scroll", queueRead, { passive: true });
    el.addEventListener("scrollend", onScrollEnd);
    el.addEventListener("pointerenter", onEnter);
    el.addEventListener("pointerleave", onLeave);
    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    el.addEventListener("touchstart", onDown as unknown as EventListener, { passive: true });
    el.addEventListener("focusin", onFocusIn);
    el.addEventListener("focusout", onFocusOut);
    el.addEventListener("wheel", onWheel, { passive: true });
    document.addEventListener("visibilitychange", onTab);
    reduceQ.addEventListener("change", onReduce);

    return () => {
      stop();
      window.clearTimeout(holdTimer);
      if (readId) cancelAnimationFrame(readId);
      io.disconnect();
      ro.disconnect();
      el.removeEventListener("scroll", queueRead);
      el.removeEventListener("scrollend", onScrollEnd);
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      el.removeEventListener("touchstart", onDown as unknown as EventListener);
      el.removeEventListener("focusin", onFocusIn);
      el.removeEventListener("focusout", onFocusOut);
      el.removeEventListener("wheel", onWheel);
      document.removeEventListener("visibilitychange", onTab);
      reduceQ.removeEventListener("change", onReduce);
      removeClones();
      delete el.dataset.state;
      delete el.dataset.holds;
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
