/*
 * Cert strip auto-scroll. Pure transition table; effects live in CertsControls.
 *
 *   static ──enable──▶ running ⇄ paused      (paused while any hold is set)
 *      ▲                  │         │
 *      └─────disable──────┴─────────┘
 *
 * "static" = no auto-scroll (reduced motion or too few items): native scroll only.
 */
export type HoldReason = "hover" | "focus" | "touch" | "offscreen" | "tab" | "interact";
export type CarouselState =
  | { kind: "static" }
  | { kind: "running" }
  | { kind: "paused"; holds: HoldReason[] };
export type CarouselEvent =
  | { type: "enable"; holds: HoldReason[] }
  | { type: "disable" }
  | { type: "hold"; reason: HoldReason }
  | { type: "release"; reason: HoldReason };

const ORDER: HoldReason[] = ["hover", "focus", "touch", "offscreen", "tab", "interact"];
const settle = (holds: HoldReason[]): CarouselState => {
  const unique = ORDER.filter((r) => holds.includes(r));
  return unique.length ? { kind: "paused", holds: unique } : { kind: "running" };
};
const holdsOf = (s: CarouselState): HoldReason[] => (s.kind === "paused" ? s.holds : []);

export function carouselTransition(state: CarouselState, event: CarouselEvent): CarouselState {
  switch (event.type) {
    case "enable":
      return state.kind === "static" ? settle(event.holds) : state;
    case "disable":
      return state.kind === "static" ? state : { kind: "static" };
    case "hold":
      if (state.kind === "static" || holdsOf(state).includes(event.reason)) return state;
      return settle([...holdsOf(state), event.reason]);
    case "release":
      if (state.kind !== "paused" || !state.holds.includes(event.reason)) return state;
      return settle(state.holds.filter((r) => r !== event.reason));
  }
}

/** Value for the scroller's data-state attribute. */
export const carouselLabel = (s: CarouselState) => s.kind;
