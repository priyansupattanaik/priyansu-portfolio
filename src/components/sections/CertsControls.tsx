"use client";

import { useEffect, useRef, useState } from "react";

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
  const pauseFor = useRef<(ms: number) => void>(() => undefined);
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
    let hover = false;
    let focus = false;
    let touch = false;
    let visible = false;
    let holdUntil = 0;
    let readId = 0;
    let noWrapUntil = 0;

    const auto = () => clones.length > 0;

    const measureLoop = () => {
      loopW = auto() && originals[0] ? clones[0].offsetLeft - originals[0].offsetLeft : 0;
    };

    const addClones = () => {
      if (clones.length || reduceQ.matches || originals.length < 2) return;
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

    const paused = () => hover || focus || touch || !visible || document.hidden || performance.now() < holdUntil;

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!auto() || paused()) {
        pos = el.scrollLeft;
        return;
      }
      if (Math.abs(el.scrollLeft - pos) > 2) pos = el.scrollLeft; // someone else scrolled
      pos += SPEED * dt;
      if (loopW && pos >= loopW) pos -= loopW;
      el.scrollTo({ left: pos, behavior: "instant" });
    };

    const start = () => {
      if (frame || !auto()) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    const stop = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    };

    pauseFor.current = (ms: number) => {
      holdUntil = performance.now() + ms;
    };

    moveRef.current = (dir: 1 | -1) => {
      pauseFor.current(RESUME_MS);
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

    const onEnter = (e: PointerEvent) => {
      if (e.pointerType === "mouse") hover = true;
    };
    const onLeave = (e: PointerEvent) => {
      if (e.pointerType === "mouse") hover = false;
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") touch = true;
    };
    const onUp = () => {
      if (!touch) return;
      touch = false;
      pauseFor.current(RESUME_MS);
    };
    const onFocusIn = () => {
      focus = true;
    };
    const onFocusOut = (e: FocusEvent) => {
      if (!el.contains(e.relatedTarget as Node | null)) focus = false;
    };
    const onWheel = () => pauseFor.current(RESUME_MS);
    const onScrollEnd = () => wrap();
    const onReduce = () => {
      if (reduceQ.matches) {
        stop();
        removeClones();
      } else {
        addClones();
        start();
      }
      queueRead();
    };

    addClones();
    read();
    const io = new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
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
    reduceQ.addEventListener("change", onReduce);
    start();

    return () => {
      stop();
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
      reduceQ.removeEventListener("change", onReduce);
      removeClones();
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
