"use client";

import { useEffect, useRef } from "react";

export function AnnotatedCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cursor = cursorRef.current;
    const supported = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)"
    );
    if (!cursor) return;
    const root = document.documentElement;
    const hide = () => {
      delete root.dataset.annotatedCursor;
      cursor.hidden = true;
    };
    const move = (event: PointerEvent) => {
      if (!supported.matches || document.fullscreenElement || event.pointerType !== "mouse" ||
          (event.target instanceof Element &&
            event.target.closest("input, textarea, select, [contenteditable], iframe"))) {
        hide();
        return;
      }
      cursor.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
      cursor.hidden = false;
      root.dataset.annotatedCursor = "true";
    };
    const leave = (event: PointerEvent) => {
      if (!event.relatedTarget) hide();
    };
    document.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerout", leave, { passive: true });
    window.addEventListener("blur", hide);
    document.addEventListener("fullscreenchange", hide);
    supported.addEventListener("change", hide);
    return () => {
      hide();
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerout", leave);
      window.removeEventListener("blur", hide);
      document.removeEventListener("fullscreenchange", hide);
      supported.removeEventListener("change", hide);
    };
  }, []);

  return (
    <div ref={cursorRef} className="annotated-cursor" hidden aria-hidden="true">
      <svg viewBox="0 0 20 26">
        <path d="M2 1.5 17 16l-7 1.2 4 7-3.4 1.5-4-7.2-4.6 4.4z" />
      </svg>
      <span>You</span>
    </div>
  );
}
