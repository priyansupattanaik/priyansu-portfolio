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
      if (!hero || !slot || !path || document.hidden) return false;
      const heroRect = hero.getBoundingClientRect();
      const onScreen = heroRect.bottom > 0 && heroRect.top < window.innerHeight;
      if (!onScreen) return false;
      const slotRect = slot.getBoundingClientRect();
      const x = slotRect.left + slotRect.width / 2 - heroRect.left;
      const y = slotRect.top + slotRect.height / 2 - heroRect.top;
      const drop = document.querySelector<HTMLElement>(".badge-drop");
      const dropRect = drop?.getBoundingClientRect();
      const anchorX = dropRect ? dropRect.left + dropRect.width / 2 - heroRect.left : x;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const bend = tokenNumber("--space-24");
      const curve = tokenNumber("--curve");
      const straight = reduce || window.innerWidth < tokenNumber("--bp-desk");
      path.setAttribute("d", straight ? `M ${x} 0 L ${x} ${y}` : `M ${anchorX} 0 Q ${(anchorX + x) / 2 + bend} ${y * curve} ${x} ${y}`);
      return true;
    };
    const tick = () => {
      if (!running) return;
      if (draw()) {
        frame = requestAnimationFrame(tick);
      } else {
        frame = 0;
      }
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };
    draw();
    wake();
    const hero = document.getElementById("hero");
    const watcher = new MutationObserver(wake);
    if (hero) watcher.observe(hero, { attributes: true, attributeFilter: ["data-visible"] });
    const resize = new ResizeObserver(wake);
    if (hero) resize.observe(hero);
    window.addEventListener("resize", wake);
    document.addEventListener("visibilitychange", wake);
    return () => {
      running = false;
      if (frame) cancelAnimationFrame(frame);
      watcher.disconnect();
      resize.disconnect();
      window.removeEventListener("resize", wake);
      document.removeEventListener("visibilitychange", wake);
    };
  }, []);

  return (
    <svg className="lanyard" data-lanyard="" aria-hidden="true">
      <path ref={ref} pathLength={1} />
    </svg>
  );
}
