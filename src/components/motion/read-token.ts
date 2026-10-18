const pxCache = new Map<string, number>();

/** Used length of a CSS token, read from the document so components never copy the value. */
export function readTokenPx(name: `--${string}`): number {
  const cached = pxCache.get(name);
  if (cached !== undefined) return cached;
  const probe = document.createElement('div');
  probe.style.position = 'absolute';
  probe.style.width = `var(${name})`;
  probe.style.pointerEvents = 'none';
  document.body.appendChild(probe);
  const px = probe.getBoundingClientRect().width;
  probe.remove();
  pxCache.set(name, px);
  return px;
}

/** Used time of a CSS token (`ms` or `s`). */
export function readTokenMs(name: `--${string}`): number {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  if (raw.endsWith('ms')) return Number.parseFloat(raw);
  if (raw.endsWith('s')) return Number.parseFloat(raw) * 1000;
  return 0;
}

export const FINE_POINTER_QUERY =
  '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';
