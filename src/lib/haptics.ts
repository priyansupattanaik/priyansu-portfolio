export function triggerHaptic(ms = 10): void {
  if (typeof window === "undefined" || typeof navigator === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (typeof navigator.vibrate !== "function") return;
  if ("userActivation" in navigator && !navigator.userActivation?.isActive) return;
  try {
    navigator.vibrate(ms);
  } catch {
    // Ignore unsupported or blocked vibration calls.
  }
}
