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

/** Motion values live here and in tokens.css. Components import these objects. */
export const duration = {
  d120: 0.12,
  d240: 0.24,
  d480: 0.48,
  d700: 0.7,
  d1000: 1,
  stagger: 0.048,
  dense: 0.024,
};

export const springs = {
  ui: { type: "spring" as const, stiffness: 400, damping: 30, mass: 1 },
  gentle: { type: "spring" as const, stiffness: 260, damping: 28, mass: 1 },
  scrub: { stiffness: 120, damping: 30, mass: 1, restDelta: 0.001 },
};

export const shift = {
  hover: -2,
  press: 2,
  shadow: 2,
  tileHover: 1.06,
  tilePress: 0.97,
};

export const scrubOffset = ["start 0.95", "start 0.6"] as const;

export const ticker = {
  velocityDivisor: 1500,
  velocityCap: 3,
  loopSeconds: 60,
};

export const failSafe = { enter: 2000, load: 3000 };
