"use client";

import { useEffect } from "react";
import { enhanceBadge } from "./enhanceBadge";

export function BadgeEnhancer() {
  useEffect(() => {
    const stopBadge = enhanceBadge();
    const badge = document.querySelector<HTMLElement>("[data-badge]");
    const drop = badge?.closest<HTMLElement>(".badge-drop");
    if (!badge || !drop) return stopBadge;

    const touchMotion = window.matchMedia("(pointer: coarse) and (prefers-reduced-motion: no-preference)");
    let generation = 0;
    let stopGyro: (() => void) | undefined;

    function syncTilt() {
      const current = ++generation;
      stopGyro?.();
      stopGyro = undefined;
      if (!touchMotion.matches) return;
      void import("./gyroBadge").then(({ startGyroBadge }) => {
        if (current === generation) stopGyro = startGyroBadge(badge!, drop!);
      });
    }

    syncTilt();
    touchMotion.addEventListener("change", syncTilt);
    return () => {
      generation += 1;
      touchMotion.removeEventListener("change", syncTilt);
      stopGyro?.();
      stopBadge();
    };
  }, []);

  return null;
}
