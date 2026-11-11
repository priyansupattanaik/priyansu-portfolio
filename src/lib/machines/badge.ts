/*
 * Hero ID badge: drag / keyboard nudge / spring home.
 *
 *   idle ──pointerDown──▶ dragging ──pointerUp──▶ springing ──settled──▶ idle
 *    │                       │ escape                 ▲  │ pointerDown
 *    └──nudge──▶ nudging ────┼──release───────────────┘  └──▶ dragging
 *                            ▼
 *                          idle (snap home)
 *   "Escape" always ends a drag; previously the pointer kept dragging after it.
 */
export type BadgePhase = "idle" | "dragging" | "nudging" | "springing";
export type BadgeEvent =
  | { type: "pointerDown" }
  | { type: "pointerUp" }
  | { type: "nudge" }
  | { type: "release" }
  | { type: "escape" }
  | { type: "settled" };

export function badgeTransition(phase: BadgePhase, event: BadgeEvent): BadgePhase {
  switch (event.type) {
    case "pointerDown":
      return "dragging";
    case "pointerUp":
      return phase === "dragging" ? "springing" : phase;
    case "nudge":
      return phase === "dragging" ? phase : "nudging";
    case "release":
      return phase === "nudging" ? "springing" : phase;
    case "escape":
      return "idle";
    case "settled":
      return phase === "springing" ? "idle" : phase;
  }
}

/** The badge is "held" (data-dragging) whenever it is away from home. */
export const badgeHeld = (phase: BadgePhase) => phase !== "idle";
