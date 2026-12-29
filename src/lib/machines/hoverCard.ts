/*
 * Social profile preview cards: one card at a time.
 *
 *   closed ──hover/focus──▶ opening ──timer──▶ open ──leave──▶ closing ──timer──▶ closed
 *               ▲              │ leave            ▲ hover/enterCard │
 *               └──────────────┘                  └─────────────────┘
 *   Escape from anything closes at once and suppresses focus-reopen for that row
 *   until focus leaves it (so the focused row does not pop the card straight back).
 */
type Via = "hover" | "focus";
export type HoverState =
  | { kind: "closed"; suppress: string | null }
  | { kind: "opening"; id: string; via: Via; shown: string | null }
  | { kind: "open"; id: string }
  | { kind: "closing"; id: string };
export type HoverEvent =
  | { type: "request"; id: string; via: Via; canPreview: boolean }
  | { type: "leave" }
  | { type: "enterCard" }
  | { type: "timer" }
  | { type: "escape" }
  | { type: "blurRow"; id: string; toSameRow: boolean };

export const hoverInitial: HoverState = { kind: "closed", suppress: null };

/** The card currently on screen, if any (opening keeps the previous one visible). */
export function shownCard(s: HoverState): string | null {
  if (s.kind === "open" || s.kind === "closing") return s.id;
  if (s.kind === "opening") return s.shown;
  return null;
}

export function hoverTransition(state: HoverState, event: HoverEvent): HoverState {
  switch (event.type) {
    case "request": {
      if (!event.canPreview) return state;
      if (event.via === "focus" && state.kind === "closed" && state.suppress === event.id) return state;
      if (state.kind === "open" && state.id === event.id) return state;
      if (state.kind === "closing" && state.id === event.id) return { kind: "open", id: event.id };
      return { kind: "opening", id: event.id, via: event.via, shown: shownCard(state) };
    }
    case "enterCard":
      if (state.kind === "closing") return { kind: "open", id: state.id };
      if (state.kind === "opening" && state.shown) return { kind: "open", id: state.shown };
      return state;
    case "leave":
      if (state.kind === "open") return { kind: "closing", id: state.id };
      if (state.kind === "opening") return state.shown ? { kind: "closing", id: state.shown } : { kind: "closed", suppress: null };
      return state;
    case "timer":
      if (state.kind === "opening") return { kind: "open", id: state.id };
      if (state.kind === "closing") return { kind: "closed", suppress: null };
      return state;
    case "escape": {
      const id = shownCard(state);
      return id ? { kind: "closed", suppress: id } : state;
    }
    case "blurRow": {
      const suppress = state.kind === "closed" && state.suppress === event.id && event.toSameRow ? state.suppress : null;
      if (state.kind === "closed") return { kind: "closed", suppress };
      return hoverTransition(state, { type: "leave" });
    }
  }
}

/** Value for data-state on the connect grid, e.g. "open:linkedin". */
export function hoverLabel(s: HoverState) {
  return s.kind === "closed" ? "closed" : `${s.kind}:${s.id}`;
}
