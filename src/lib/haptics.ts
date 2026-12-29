let lastPulse = 0;

export function triggerHaptic(ms = 10): void {
  if (typeof window === "undefined" || typeof navigator === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (typeof navigator.vibrate !== "function") return;
  const now = performance.now();
  // A pointerdown listener and a click handler can both ask. One tap is one pulse.
  if (now - lastPulse < 50) return;
  lastPulse = now;
  try {
    navigator.vibrate(ms);
  } catch {
    // Ignore unsupported or blocked vibration calls.
  }
}
