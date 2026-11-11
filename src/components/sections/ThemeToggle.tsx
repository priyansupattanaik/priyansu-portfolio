"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { resolveTheme, themeTransition, type Theme, type ThemeState } from "@/lib/machines/theme";

const KEY = "theme";
const META = { light: "#e9edf3", dark: "#0e1118" } as const;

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

function apply({ theme, source }: ThemeState, animate: boolean) {
  const root = document.documentElement;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (animate && !reduce) {
    root.classList.add("theme-anim");
    window.setTimeout(() => root.classList.remove("theme-anim"), 320);
  }
  root.dataset.theme = theme;
  root.dataset.themeSource = source;
  root.style.colorScheme = theme;
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute("content", META[theme]));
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
    apply(machine.current, false);
    const onSystem = () => {
      const prev = machine.current;
      if (!prev) return;
      const next = themeTransition(prev, { type: "system", dark: mq.matches });
      if (next === prev) return;
      machine.current = next;
      apply(next, true);
    };
    mq.addEventListener("change", onSystem);
    return () => mq.removeEventListener("change", onSystem);
  }, []);

  const toggle = () => {
    const prev = machine.current ?? resolveTheme(stored(), current() === "dark");
    const next = themeTransition(prev, { type: "toggle" });
    machine.current = next;
    apply(next, true);
    try {
      localStorage.setItem(KEY, next.theme);
    } catch {
      /* storage unavailable: theme still applies for this visit */
    }
  };

  return (
    <button type="button" className="nav-theme" aria-label="Dark mode" aria-pressed={theme ? theme === "dark" : undefined} onClick={toggle}>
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
