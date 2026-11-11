// Unit tests for the pure state machines in src/lib/machines (node:test, no deps).
// Run: pnpm test:unit   (Node >= 23.6 strips the TypeScript types natively)
import { test } from "node:test";
import assert from "node:assert/strict";
import { carouselTransition, carouselLabel } from "../../src/lib/machines/carousel.ts";
import { hoverTransition, hoverInitial, shownCard, hoverLabel } from "../../src/lib/machines/hoverCard.ts";
import { badgeTransition, badgeHeld } from "../../src/lib/machines/badge.ts";
import { navScrollTransition, NAV_HIDE_AFTER } from "../../src/lib/machines/navScroll.ts";
import { resolveTheme, themeTransition } from "../../src/lib/machines/theme.ts";

test("carousel: enable from static settles on holds", () => {
  assert.deepEqual(carouselTransition({ kind: "static" }, { type: "enable", holds: [] }), { kind: "running" });
  assert.deepEqual(carouselTransition({ kind: "static" }, { type: "enable", holds: ["offscreen", "hover"] }), { kind: "paused", holds: ["hover", "offscreen"] });
  const running = { kind: "running" };
  assert.equal(carouselTransition(running, { type: "enable", holds: ["hover"] }), running, "enable is a no-op once enabled");
});
test("carousel: hold/release is a set; running only with no holds", () => {
  let s = { kind: "running" };
  s = carouselTransition(s, { type: "hold", reason: "hover" });
  assert.deepEqual(s, { kind: "paused", holds: ["hover"] });
  const same = carouselTransition(s, { type: "hold", reason: "hover" });
  assert.equal(same, s, "duplicate hold returns the same state");
  s = carouselTransition(s, { type: "hold", reason: "focus" });
  s = carouselTransition(s, { type: "release", reason: "hover" });
  assert.deepEqual(s, { kind: "paused", holds: ["focus"] });
  assert.equal(carouselTransition(s, { type: "release", reason: "touch" }), s, "releasing an absent hold is a no-op");
  s = carouselTransition(s, { type: "release", reason: "focus" });
  assert.deepEqual(s, { kind: "running" });
  assert.equal(carouselTransition(s, { type: "release", reason: "focus" }), s);
});
test("carousel: static ignores holds; disable from anywhere", () => {
  const st = { kind: "static" };
  assert.equal(carouselTransition(st, { type: "hold", reason: "hover" }), st);
  assert.equal(carouselTransition(st, { type: "release", reason: "hover" }), st);
  assert.equal(carouselTransition(st, { type: "disable" }), st);
  assert.deepEqual(carouselTransition({ kind: "paused", holds: ["tab"] }, { type: "disable" }), { kind: "static" });
  assert.deepEqual(carouselTransition({ kind: "running" }, { type: "disable" }), { kind: "static" });
  assert.equal(carouselLabel({ kind: "paused", holds: ["tab"] }), "paused");
});

const req = (id, via = "hover", canPreview = true) => ({ type: "request", id, via, canPreview });
test("hover: closed -> opening -> open -> closing -> closed", () => {
  let s = hoverTransition(hoverInitial, req("in"));
  assert.deepEqual(s, { kind: "opening", id: "in", via: "hover", shown: null });
  assert.equal(shownCard(s), null);
  s = hoverTransition(s, { type: "timer" });
  assert.deepEqual(s, { kind: "open", id: "in" });
  assert.equal(hoverLabel(s), "open:in");
  s = hoverTransition(s, { type: "leave" });
  assert.deepEqual(s, { kind: "closing", id: "in" });
  s = hoverTransition(s, { type: "timer" });
  assert.deepEqual(s, hoverInitial);
  assert.equal(hoverLabel(s), "closed");
});
test("hover: no preview on coarse pointers; re-request is idempotent", () => {
  assert.equal(hoverTransition(hoverInitial, req("in", "hover", false)), hoverInitial);
  const open = { kind: "open", id: "in" };
  assert.equal(hoverTransition(open, req("in")), open);
  assert.deepEqual(hoverTransition({ kind: "closing", id: "in" }, req("in")), open, "returning to the row cancels the close");
});
test("hover: switching rows keeps the old card until the new one opens", () => {
  let s = hoverTransition({ kind: "open", id: "a" }, req("b"));
  assert.deepEqual(s, { kind: "opening", id: "b", via: "hover", shown: "a" });
  assert.equal(shownCard(s), "a");
  assert.deepEqual(hoverTransition(s, { type: "enterCard" }), { kind: "open", id: "a" }, "entering the visible card keeps it");
  assert.deepEqual(hoverTransition(s, { type: "leave" }), { kind: "closing", id: "a" });
  assert.deepEqual(hoverTransition(s, { type: "timer" }), { kind: "open", id: "b" });
  assert.deepEqual(hoverTransition({ kind: "closing", id: "a" }, req("b")), { kind: "opening", id: "b", via: "hover", shown: "a" });
});
test("hover: leave while opening with nothing shown closes; enterCard edge cases", () => {
  const opening = { kind: "opening", id: "a", via: "hover", shown: null };
  assert.deepEqual(hoverTransition(opening, { type: "leave" }), hoverInitial);
  assert.equal(hoverTransition(opening, { type: "enterCard" }), opening);
  assert.deepEqual(hoverTransition({ kind: "closing", id: "a" }, { type: "enterCard" }), { kind: "open", id: "a" });
  assert.equal(hoverTransition(hoverInitial, { type: "enterCard" }), hoverInitial);
  assert.equal(hoverTransition(hoverInitial, { type: "leave" }), hoverInitial);
  assert.equal(hoverTransition(hoverInitial, { type: "timer" }), hoverInitial);
  const open = { kind: "open", id: "a" };
  assert.equal(hoverTransition(open, { type: "timer" }), open);
});
test("hover: escape closes and suppresses focus-reopen on that row only", () => {
  let s = hoverTransition({ kind: "open", id: "a" }, { type: "escape" });
  assert.deepEqual(s, { kind: "closed", suppress: "a" });
  assert.equal(hoverTransition(s, req("a", "focus")), s, "focus on the same row stays closed");
  assert.equal(hoverTransition(s, req("a")).kind, "opening", "mouse hover still opens");
  assert.equal(hoverTransition(s, req("b", "focus")).kind, "opening");
  assert.deepEqual(hoverTransition(s, { type: "blurRow", id: "a", toSameRow: true }), s);
  assert.deepEqual(hoverTransition(s, { type: "blurRow", id: "a", toSameRow: false }), hoverInitial);
  assert.equal(hoverTransition(hoverInitial, { type: "escape" }), hoverInitial);
  assert.deepEqual(hoverTransition({ kind: "opening", id: "b", via: "hover", shown: "a" }, { type: "escape" }), { kind: "closed", suppress: "a" });
});
test("hover: blurRow from open behaves like leave", () => {
  assert.deepEqual(hoverTransition({ kind: "open", id: "a" }, { type: "blurRow", id: "a", toSameRow: false }), { kind: "closing", id: "a" });
});

test("badge: drag lifecycle", () => {
  assert.equal(badgeTransition("idle", { type: "pointerDown" }), "dragging");
  assert.equal(badgeTransition("dragging", { type: "pointerUp" }), "springing");
  assert.equal(badgeTransition("springing", { type: "settled" }), "idle");
  assert.equal(badgeTransition("springing", { type: "pointerDown" }), "dragging", "grab mid-spring");
  assert.equal(badgeTransition("idle", { type: "pointerUp" }), "idle");
  assert.equal(badgeTransition("nudging", { type: "pointerUp" }), "nudging");
});
test("badge: keyboard nudge lifecycle", () => {
  assert.equal(badgeTransition("idle", { type: "nudge" }), "nudging");
  assert.equal(badgeTransition("springing", { type: "nudge" }), "nudging", "nudge interrupts the spring");
  assert.equal(badgeTransition("dragging", { type: "nudge" }), "dragging", "pointer drag wins");
  assert.equal(badgeTransition("nudging", { type: "release" }), "springing");
  assert.equal(badgeTransition("idle", { type: "release" }), "idle");
  assert.equal(badgeTransition("dragging", { type: "release" }), "dragging");
});
test("badge: escape always ends at idle; settled only from springing", () => {
  for (const p of ["idle", "dragging", "nudging", "springing"]) assert.equal(badgeTransition(p, { type: "escape" }), "idle");
  for (const p of ["idle", "dragging", "nudging"]) assert.equal(badgeTransition(p, { type: "settled" }), p);
  assert.equal(badgeHeld("idle"), false);
  for (const p of ["dragging", "nudging", "springing"]) assert.equal(badgeHeld(p), true);
});

test("nav scroll: hides on scroll-down past the threshold, shows on scroll-up", () => {
  let s = { hidden: false, lastY: 0 };
  s = navScrollTransition(s, 100, false);
  assert.deepEqual(s, { hidden: false, lastY: 100 }, "below threshold stays shown");
  s = navScrollTransition(s, NAV_HIDE_AFTER + 100, false);
  assert.equal(s.hidden, true);
  const jitter = navScrollTransition(s, s.lastY - 3, false);
  assert.equal(jitter, s, "sub-threshold jitter is ignored");
  s = navScrollTransition(s, s.lastY - 40, false);
  assert.equal(s.hidden, false);
});
test("nav scroll: never hidden while the menu is open", () => {
  const hidden = { hidden: true, lastY: 900 };
  assert.deepEqual(navScrollTransition(hidden, 1200, true), { hidden: false, lastY: 1200 });
  assert.deepEqual(navScrollTransition({ hidden: false, lastY: 900 }, 1200, true), { hidden: false, lastY: 1200 });
});

test("theme: resolve stored vs system", () => {
  assert.deepEqual(resolveTheme("dark", false), { theme: "dark", source: "stored" });
  assert.deepEqual(resolveTheme("light", true), { theme: "light", source: "stored" });
  assert.deepEqual(resolveTheme(null, true), { theme: "dark", source: "system" });
  assert.deepEqual(resolveTheme("garbage", false), { theme: "light", source: "system" });
});
test("theme: toggle stores; system changes only apply when following system", () => {
  const sys = { theme: "light", source: "system" };
  assert.deepEqual(themeTransition(sys, { type: "system", dark: true }), { theme: "dark", source: "system" });
  const stored = themeTransition(sys, { type: "toggle" });
  assert.deepEqual(stored, { theme: "dark", source: "stored" });
  assert.equal(themeTransition(stored, { type: "system", dark: false }), stored);
  assert.deepEqual(themeTransition(stored, { type: "toggle" }), { theme: "light", source: "stored" });
});
