"use client";

import React, { useEffect, useRef, useState } from "react";

export function Cursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [cursorText, setCursorText] = useState("");
  const [isHovered, setIsHovered] = useState(false);
  const [enabled, setEnabled] = useState(false);

  const coords = useRef({
    mouseX: -100,
    mouseY: -100,
    dotX: -100,
    dotY: -100,
    ringX: -100,
    ringY: -100,
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const isCoarse = window.matchMedia("(pointer: coarse)").matches;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (isCoarse || prefersReducedMotion) return;

    setEnabled(true);

    let rafId: number;

    const onMouseMove = (e: MouseEvent) => {
      coords.current.mouseX = e.clientX;
      coords.current.mouseY = e.clientY;
      setIsVisible(true);

      const target = e.target as HTMLElement | null;
      if (target) {
        const interactive = target.closest("a, button, [data-cursor], [data-cursor-label]");
        if (interactive) {
          setIsHovered(true);
          const label = interactive.getAttribute("data-cursor-label");
          setCursorText(label || "");
        } else {
          setIsHovered(false);
          setCursorText("");
        }
      }
    };

    const onMouseLeave = () => {
      setIsVisible(false);
    };

    const render = () => {
      const c = coords.current;
      c.dotX += (c.mouseX - c.dotX) * 0.35;
      c.dotY += (c.mouseY - c.dotY) * 0.35;
      c.ringX += (c.mouseX - c.ringX) * 0.16;
      c.ringY += (c.mouseY - c.ringY) * 0.16;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${c.dotX - 4}px, ${c.dotY - 4}px, 0)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${c.ringX - 16}px, ${c.ringY - 16}px, 0)`;
      }

      rafId = requestAnimationFrame(render);
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);
    rafId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseleave", onMouseLeave);
      cancelAnimationFrame(rafId);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none transition-opacity duration-200 ${
        isVisible ? "opacity-100" : "opacity-0"
      }`}
    >
      {/* 8px Dot */}
      <div
        ref={dotRef}
        className="fixed top-0 left-0 z-[100] h-2 w-2 rounded-full bg-[var(--text)] mix-blend-difference"
      />
      {/* 32px Ring */}
      <div
        ref={ringRef}
        className={`fixed top-0 left-0 z-[100] flex items-center justify-center rounded-full transition-[width,height,border-color,background-color] duration-200 ${
          cursorText
            ? "h-[72px] w-[72px] -ml-[20px] -mt-[20px] bg-[var(--accent)] text-[var(--accent-ink)] font-mono text-[11px] font-medium"
            : isHovered
            ? "h-8 w-8 scale-150 border border-[var(--accent)]"
            : "h-8 w-8 border border-[var(--hairline-strong)]"
        }`}
      >
        {cursorText && <span>{cursorText}</span>}
      </div>
    </div>
  );
}
