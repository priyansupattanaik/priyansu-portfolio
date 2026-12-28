"use client";

import { useEffect } from "react";

const SHEEN_TARGETS =
  ".work-film-card, .connect-row > .connect-face, .skill-card > .lift-f, .cert-card .ticket-face, .cred-cert-card";

/** Tracks pointer coordinates locally on the hovered card for a faint specular light catch. */
export function PointerSheen() {
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const reduceQ = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    let current: HTMLElement | null = null;
    let x = 0;
    let y = 0;

    const clear = () => {
      if (current) {
        current.style.removeProperty("--mx");
        current.style.removeProperty("--my");
        current = null;
      }
    };

    const paint = () => {
      raf = 0;
      if (current && !reduceQ.matches) {
        current.style.setProperty("--mx", `${x.toFixed(1)}px`);
        current.style.setProperty("--my", `${y.toFixed(1)}px`);
      }
    };

    const onMove = (event: PointerEvent) => {
      if (reduceQ.matches) return;
      const target = event.target instanceof Element ? event.target.closest(SHEEN_TARGETS) : null;
      const el = target instanceof HTMLElement ? target : null;
      if (el !== current) clear();
      current = el;
      if (!current) return;
      const box = current.getBoundingClientRect();
      x = event.clientX - box.left;
      y = event.clientY - box.top;
      if (!raf) raf = window.requestAnimationFrame(paint);
    };

    const onOut = (event: PointerEvent) => {
      if (!event.relatedTarget) clear();
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerout", onOut, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      clear();
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerout", onOut);
    };
  }, []);

  return null;
}
