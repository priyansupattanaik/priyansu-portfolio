export function tokenNumber(name: string) {
  if (typeof window === "undefined") return 0;
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const value = Number.parseFloat(raw);
  return Number.isFinite(value) ? value : 0;
}

export function tokenMs(name: string) {
  return tokenNumber(name);
}

export function tokenSeconds(name: string) {
  if (typeof window === "undefined") return 0;
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  if (raw.endsWith("ms")) return Number.parseFloat(raw) / 1000;
  return Number.parseFloat(raw);
}
