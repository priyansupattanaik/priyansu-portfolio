/**
 * 0 when the scroll marker is at `from`, 1 when it reaches `to`.
 * Smoothstep, so a slow scroll eases the highlight off one tab and onto the next
 * across the whole gap. No time delay: the value is only a function of scroll.
 */
export function navIndicatorT(marker: number, from: number, to: number): number {
  if (!(to > from)) return 0;
  const raw = (marker - from) / (to - from);
  const t = raw <= 0 ? 0 : raw >= 1 ? 1 : raw;
  return t * t * (3 - 2 * t);
}
