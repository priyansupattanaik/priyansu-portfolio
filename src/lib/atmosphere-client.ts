"use client";

import { useSyncExternalStore } from "react";
import type { Occasion } from "./calendar";

function subscribeSearch(callback: () => void) {
  window.addEventListener("popstate", callback);
  return () => window.removeEventListener("popstate", callback);
}

const readSearch = () => window.location.search;
const serverSearch = () => "";

export function useAtmosphereSearch() {
  return useSyncExternalStore(subscribeSearch, readSearch, serverSearch);
}

let currentOccasion: Occasion | null = null;
const listeners = new Set<() => void>();

export function publishOccasion(occasion: Occasion | null) {
  if (currentOccasion?.id === occasion?.id && currentOccasion?.tickerPhrase === occasion?.tickerPhrase) return;
  currentOccasion = occasion;
  listeners.forEach((listener) => listener());
}

function subscribeOccasion(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function useActiveOccasion() {
  return useSyncExternalStore(subscribeOccasion, () => currentOccasion, () => null);
}
