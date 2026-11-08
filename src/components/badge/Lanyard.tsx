"use client";

import { useEffect, useRef } from "react";
import { tokenNumber } from "@/components/motion/config";

export function Lanyard() {
  const ref = useRef<SVGPathElement>(null);

  useEffect(() => {
    let frame = 0;
    const draw = () => {
      const hero = document.getElementById("hero-sticky") || document.getElementById("hero");
      const slot = document.getElementById("badge-slot");
      const path = ref.current;
      if (!hero || !slot || !path || document.hidden) return false;
      const heroRect = hero.getBoundingClientRect();
      const onScreen = heroRect.bottom > 0 && heroRect.top < window.innerHeight;
      if (!onScreen) return false;
      const slotRect = slot.getBoundingClientRect();
      const x = slotRect.left + slotRect.width / 2 - heroRect.left;
      const y = slotRect.top + slotRect.height / 2 - heroRect.top;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const bend = tokenNumber("--space-24");
      const curve = tokenNumber("--curve");
      const d = reduce ? `M ${x} 0 L ${x} ${y}` : `M ${x} 0 Q ${x + bend} ${y * curve} ${x} ${y}`;
      path.setAttribute("d", d);
      return true;
    };
    const loop = () => {
      frame = 0;
      if (draw()) frame = requestAnimationFrame(loop);
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(loop);
    };
    wake();
    window.addEventListener("scroll", wake, { passive: true });
    document.addEventListener("visibilitychange", wake);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", wake);
      document.removeEventListener("visibilitychange", wake);
    };
  }, []);

  return (
    <svg className="lanyard" data-lanyard="" aria-hidden="true">
      <path ref={ref} />
    </svg>
  );
}
