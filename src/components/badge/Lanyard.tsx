"use client";

import { useEffect, useRef } from "react";
import { tokenNumber } from "@/components/motion/config";

export function Lanyard() {
  const ref = useRef<SVGPathElement>(null);

  useEffect(() => {
    let frame = 0;
    let running = true;
    const draw = () => {
      const hero = document.getElementById("hero");
      const slot = document.getElementById("badge-slot");
      const path = ref.current;
      if (!hero || !slot || !path) return;
      const heroRect = hero.getBoundingClientRect();
      const slotRect = slot.getBoundingClientRect();
      const x = slotRect.left + slotRect.width / 2 - heroRect.left;
      const y = slotRect.top + slotRect.height / 2 - heroRect.top;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const bend = tokenNumber("--space-24");
      const curve = tokenNumber("--curve");
      const straight = reduce || window.innerWidth < tokenNumber("--bp-desk");
      path.setAttribute("d", straight ? `M ${x} 0 L ${x} ${y}` : `M ${x} 0 Q ${x + bend} ${y * curve} ${x} ${y}`);
    };
    const tick = () => {
      if (!running) return;
      const hero = document.getElementById("hero");
      if (!hero || hero.dataset.visible === "false" || document.hidden) {
        frame = 0;
        return;
      }
      draw();
      frame = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const hero = document.getElementById("hero");
    const watcher = new MutationObserver(wake);
    if (hero) watcher.observe(hero, { attributes: true, attributeFilter: ["data-visible"] });
    const resize = new ResizeObserver(wake);
    if (hero) resize.observe(hero);
    document.addEventListener("visibilitychange", wake);
    wake();
    return () => {
      running = false;
      if (frame) cancelAnimationFrame(frame);
      watcher.disconnect();
      resize.disconnect();
      document.removeEventListener("visibilitychange", wake);
    };
  }, []);

  return (
    <svg className="lanyard" data-lanyard="" aria-hidden="true">
      <path ref={ref} pathLength={1} />
    </svg>
  );
}
