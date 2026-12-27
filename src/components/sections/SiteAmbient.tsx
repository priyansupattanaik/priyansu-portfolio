"use client";

import { useEffect, useRef } from "react";
import type { SolarPhase } from "@/lib/solar";

/** Fixed continuation of the subtle solar sky below the hero. No particles or scenes. */
export function SiteAmbient({ phase }: { phase: SolarPhase }) {
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;
    const apply = () => {
      frame = 0;
      const wrapper = wrapperRef.current;
      if (!wrapper) return;
      const hero = document.getElementById("hero");
      if (!hero) {
        wrapper.style.opacity = "0.22";
        return;
      }
      const bottom = hero.getBoundingClientRect().bottom;
      const view = window.innerHeight;
      const start = view * 0.86;
      const span = Math.max(view * 0.36, 220);
      const t = Math.min(1, Math.max(0, (start - bottom) / span));
      wrapper.style.opacity = (t <= 0 ? 0 : 0.2 + t * 0.02).toFixed(3);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(apply);
    };
    apply();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div ref={wrapperRef} className="site-ambient" data-solar-phase={phase} aria-hidden="true">
      <div className="hero-atmo-sky" />
      <div className="hero-atmo-aureole" />
    </div>
  );
}
