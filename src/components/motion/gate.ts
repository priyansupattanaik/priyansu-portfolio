"use client";

import { useSyncExternalStore } from "react";

function subscribe(query: string, onChange: () => void) {
  const media = window.matchMedia(query);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function useMedia(query: string) {
  return useSyncExternalStore(
    (onChange) => subscribe(query, onChange),
    () => window.matchMedia(query).matches,
    () => false,
  );
}

export function useWide() {
  return useMedia("(min-width: 1024px)");
}

export function useFine() {
  return useMedia("(hover: hover) and (pointer: fine)");
}

export function useReduce() {
  return useMedia("(prefers-reduced-motion: reduce)");
}

export function motionReady() {
  return typeof window !== "undefined"
    && "IntersectionObserver" in window
    && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
