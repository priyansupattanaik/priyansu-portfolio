"use client";

import { useEffect, useRef, useSyncExternalStore, type MouseEvent } from "react";
import { triggerHaptic } from "@/lib/haptics";
import { resolveTheme, themeTransition, type Theme, type ThemeState } from "@/lib/machines/theme";
import { playThock } from "@/lib/sound";

const KEY = "theme";
const META = { light: "#f7f9fc", dark: "#06080d" } as const;
const STYLE_ID = "theme-p-style";

/* Letter hangs down from the toggle. Origin is the top centre.
   Stem and bowl wind one way; the counter winds the other so the hole reads as P.
   A disk on the same origin closes the hole and the corners at the end. */
const P_START = 0.18;
const P_HEIGHT = 220;
const P_HALF = 80;
const BOWL = { x: 8, y: 72, r: 72, hole: 34 };
const KAPPA = 0.5522847498;
const SAMPLES = 24;

let wipeId = 0;
let wipeVt: ViewTransition | null = null;

function current(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

function stored(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

function commit({ theme, source }: ThemeState) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.dataset.themeSource = source;
  root.style.colorScheme = theme;
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute("content", META[theme]));
}

function themeMs(): number {
  const raw = getComputedStyle(document.documentElement).getPropertyValue("--d-theme-p").trim();
  const n = Number.parseFloat(raw);
  if (!Number.isFinite(n) || n <= 0) return 480;
  return /ms$/i.test(raw) || !/s$/i.test(raw) ? n : n * 1000;
}

function n(value: number): string {
  return value.toFixed(2);
}

function circle(cx: number, cy: number, r: number, dir: 1 | -1): string {
  const k = r * KAPPA;
  if (dir === 1) {
    return `M${n(cx)} ${n(cy - r)}C${n(cx + k)} ${n(cy - r)} ${n(cx + r)} ${n(cy - k)} ${n(cx + r)} ${n(cy)}C${n(cx + r)} ${n(cy + k)} ${n(cx + k)} ${n(cy + r)} ${n(cx)} ${n(cy + r)}C${n(cx - k)} ${n(cy + r)} ${n(cx - r)} ${n(cy + k)} ${n(cx - r)} ${n(cy)}C${n(cx - r)} ${n(cy - k)} ${n(cx - k)} ${n(cy - r)} ${n(cx)} ${n(cy - r)}Z`;
  }
  return `M${n(cx)} ${n(cy - r)}C${n(cx - k)} ${n(cy - r)} ${n(cx - r)} ${n(cy - k)} ${n(cx - r)} ${n(cy)}C${n(cx - r)} ${n(cy + k)} ${n(cx - k)} ${n(cy + r)} ${n(cx)} ${n(cy + r)}C${n(cx + k)} ${n(cy + r)} ${n(cx + r)} ${n(cy + k)} ${n(cx + r)} ${n(cy)}C${n(cx + r)} ${n(cy - k)} ${n(cx + k)} ${n(cy - r)} ${n(cx)} ${n(cy - r)}Z`;
}

function clamp01(t: number): number {
  return Math.min(1, Math.max(0, t));
}

/* Zero slope at both ends, so the hole and the final fill ease in and settle. */
function smootherstep(t: number): number {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
}

function letterPath(x: number, y: number, scale: number, hole: number, cover: number): string {
  const px = (local: number) => x + local * scale;
  const py = (local: number) => y + local * scale;
  const stem = `M${n(px(-80))} ${n(py(0))}L${n(px(-38))} ${n(py(0))}L${n(px(-38))} ${n(py(P_HEIGHT))}L${n(px(-80))} ${n(py(P_HEIGHT))}Z`;
  const bowl = circle(px(BOWL.x), py(BOWL.y), BOWL.r * scale, 1);
  const counter = circle(px(BOWL.x), py(BOWL.y), Math.max(hole, 0.4), -1);
  const disk = circle(x, y, Math.max(cover, 0.4), 1);
  return `${stem}${bowl}${counter}${disk}`;
}

function readableScale(x: number, y: number): number {
  const room = Math.min(
    (window.innerHeight - y - 12) / P_HEIGHT,
    (x - 12) / P_HALF,
    (window.innerWidth - x - 12) / P_HALF,
  );
  return Math.max(P_START, room);
}

function coverRadius(x: number, y: number): number {
  return Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y)) + 28;
}

function writeClip(x: number, y: number, ms: number) {
  const end = readableScale(x, y);
  const radius = coverRadius(x, y);
  const frames = Array.from({ length: SAMPLES + 1 }, (_, i) => {
    const t = i / SAMPLES;
    // Ease-out the whole way so the letter never stops and then restarts.
    const grown = 1 - (1 - t) ** 3;
    const scale = P_START + (end - P_START) * grown;
    // Counter closes on its own smooth curve, overlapping the growth.
    const hole = BOWL.hole * scale * (1 - smootherstep((t - 0.28) / 0.42));
    // Corners fill only after the letter is readable, easing in from rest.
    const cover = radius * smootherstep((t - 0.46) / 0.54);
    return `${((t * 100).toFixed(2))}%{clip-path:path("${letterPath(x, y, scale, hole, cover)}")}`;
  }).join("");
  let style = document.getElementById(STYLE_ID);
  if (!style) {
    style = document.createElement("style");
    style.id = STYLE_ID;
    document.head.appendChild(style);
  }
  style.textContent = `@keyframes theme-p-clip{${frames}}html.theme-p::view-transition-new(root){animation:theme-p-clip ${ms}ms linear both}`;
}

function clearClip() {
  document.getElementById(STYLE_ID)?.remove();
  document.documentElement.classList.remove("theme-p");
}

function abortWipe() {
  wipeId += 1;
  const vt = wipeVt;
  wipeVt = null;
  vt?.skipTransition();
  clearClip();
}

function reveal(button: HTMLButtonElement, commitFn: () => void, origin?: { x: number; y: number }) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canWipe = !reduce && typeof document.startViewTransition === "function";
  if (!canWipe || wipeVt) {
    if (wipeVt) abortWipe();
    commitFn();
    return;
  }
  const rect = button.getBoundingClientRect();
  const x = origin?.x ?? rect.left + rect.width / 2;
  const y = origin?.y ?? rect.top + rect.height / 2;
  const root = document.documentElement;
  const ms = themeMs();
  writeClip(x, y, ms);
  root.classList.add("theme-p");
  const id = ++wipeId;
  let vt: ViewTransition;
  try {
    vt = document.startViewTransition(() => {
      if (id !== wipeId) return;
      commitFn();
    });
  } catch {
    clearClip();
    commitFn();
    return;
  }
  wipeVt = vt;
  vt.finished.finally(() => {
    if (id !== wipeId) return;
    wipeVt = null;
    clearClip();
  });
}

export function ThemeToggle() {
  // null on the server and during hydration, so aria-pressed never mismatches.
  const theme = useSyncExternalStore<Theme | null>(subscribe, current, () => null);
  const machine = useRef<ThemeState | null>(null);

  useEffect(() => {
    // Re-derived on mount: a hydration recovery re-render (e.g. a host injecting
    // markup into <head>) can drop the data-theme the head script set before paint.
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    machine.current = resolveTheme(stored(), mq.matches);
    commit(machine.current);
    const onSystem = () => {
      const prev = machine.current;
      if (!prev) return;
      const next = themeTransition(prev, { type: "system", dark: mq.matches });
      if (next === prev) return;
      machine.current = next;
      abortWipe();
      commit(next);
    };
    mq.addEventListener("change", onSystem);
    return () => {
      mq.removeEventListener("change", onSystem);
      abortWipe();
    };
  }, []);

  const toggle = (event: MouseEvent<HTMLButtonElement>) => {
    triggerHaptic(8);
    playThock();
    const prev = machine.current ?? resolveTheme(stored(), current() === "dark");
    const next = themeTransition(prev, { type: "toggle" });
    machine.current = next;
    try {
      localStorage.setItem(KEY, next.theme);
    } catch {
      /* storage unavailable: theme still applies for this visit */
    }
    const hasCoords =
      Number.isFinite(event.clientX) &&
      Number.isFinite(event.clientY) &&
      !(event.clientX === 0 && event.clientY === 0);
    const origin = hasCoords ? { x: event.clientX, y: event.clientY } : undefined;
    reveal(event.currentTarget, () => commit(next), origin);
  };

  return (
    <button type="button" className="nav-theme" aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"} aria-pressed={theme ? theme === "dark" : undefined} onClick={toggle}>
      <svg className="icon-moon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
      </svg>
      <svg className="icon-sun" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
    </button>
  );
}
