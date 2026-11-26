"use client";

import { useEffect } from "react";
import { enhanceBadge } from "./enhanceBadge";

export function BadgeEnhancer() {
  useEffect(() => {
    const stopDesk = enhanceBadge();
    let stopGyro: (() => void) | undefined;
    let started = false;
    const start = () => {
      if (started) return;
      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      started = true;
      void import("./gyroBadge").then((mod) => {
        stopGyro = mod.startGyroBadge();
      });
    };
    const idle = window.requestIdleCallback?.(start, { timeout: 1200 });
    const timer = idle === undefined ? window.setTimeout(start, 1) : 0;
    return () => {
      stopDesk();
      stopGyro?.();
      if (idle !== undefined) window.cancelIdleCallback(idle);
      if (timer) window.clearTimeout(timer);
    };
  }, []);
  return null;
}
