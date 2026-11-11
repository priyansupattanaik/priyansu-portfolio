/*
 * Nav bar hide-on-scroll. shown ⇄ hidden, driven by scroll deltas.
 * Never hidden near the top or while the mobile menu is open.
 */
export type NavScroll = { hidden: boolean; lastY: number };
export const NAV_HIDE_AFTER = 160;
const NAV_JITTER = 6;

export function navScrollTransition(state: NavScroll, y: number, menuOpen: boolean): NavScroll {
  if (menuOpen) return state.hidden ? { hidden: false, lastY: y } : { ...state, lastY: y };
  const delta = y - state.lastY;
  if (Math.abs(delta) < NAV_JITTER) return state;
  return { hidden: delta > 0 && y > NAV_HIDE_AFTER, lastY: y };
}
