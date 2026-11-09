"use client";

import { useEffect, useRef } from "react";

export function Lanyard() {
  const ref = useRef<SVGPathElement>(null);
  const ribbonRef = useRef<SVGPathElement>(null);
  const stitchRef = useRef<SVGPathElement>(null);
  const clipRef = useRef<SVGGElement>(null);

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

      const dx = x - anchorX;
      const tension = Math.max(0, 1 - Math.abs(dx) / 140);
      const sagX = (dx >= 0 ? 1 : -1) * 14 * tension;
      const controlX = (anchorX + x) / 2 + sagX;
      const controlY = y * (0.46 + 0.04 * tension);

      const d = reduce || window.innerWidth < 1024
        ? `M ${anchorX} 0 L ${x} ${y}`
        : `M ${anchorX} 0 Q ${controlX} ${controlY} ${x} ${y}`;

      path.setAttribute("d", d);
      ribbonRef.current?.setAttribute("d", d);
      stitchRef.current?.setAttribute("d", d);
      clipRef.current?.setAttribute("transform", `translate(${x}, ${y})`);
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
      {/* Primary path measured by audit.mjs - terminates at (x, y) */}
      <path ref={ref} className="lanyard-strap" pathLength={1} />
      <path ref={ribbonRef} className="lanyard-ribbon" pathLength={1} />
      <path ref={stitchRef} className="lanyard-stitch" pathLength={1} />
      <g ref={clipRef} className="lanyard-clip">
        {/* Upper crimped clamp holding ribbon */}
        <rect x="-10" y="-18" width="20" height="7" rx="2" className="clip-metal" />
        {/* Metal swivel loop ring */}
        <rect x="-7" y="-11" width="14" height="6" rx="2" className="clip-ring" />
        {/* Clasp tongue entering slot hole */}
        <path d="M -5 -5 L -5 3 Q -5 6 0 6 Q 5 6 5 3 L 5 -5 Z" className="clip-metal" />
        <circle cx="0" cy="-2" r="1.5" className="clip-rivet" />
      </g>
    </svg>
  );
}
