import { useEffect, useSyncExternalStore } from "react";

export type ThemeChoice = "light" | "dark" | "system";

const KEY = "theme";

type ThemeState = {
  choice: ThemeChoice;
  dark: boolean;
};

let state: ThemeState = { choice: "system", dark: false };
const listeners = new Set<() => void>();
let listening = false;
let booted = false;

function readChoice(): ThemeChoice {
  try {
    const stored = localStorage.getItem(KEY);
    if (stored === "light" || stored === "dark" || stored === "system") return stored;
  } catch {
    /* keep system */
  }
  return "system";
}

function systemDark() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function resolveDark(choice: ThemeChoice) {
  if (choice === "dark") return true;
  if (choice === "light") return false;
  return systemDark();
}

function emit(next: ThemeState) {
  state = next;
  listeners.forEach((listener) => listener());
}

function apply(choice: ThemeChoice) {
  const dark = resolveDark(choice);
  document.documentElement.classList.toggle("dark", dark);
  emit({ choice, dark });
}

function boot() {
  if (booted) return;
  booted = true;
  const choice = readChoice();
  const dark = document.documentElement.classList.contains("dark");
  state = { choice, dark };
  if (!listening) {
    listening = true;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    media.addEventListener("change", () => {
      if (state.choice === "system") apply("system");
    });
  }
}

export function setThemeChoice(choice: ThemeChoice, origin?: { x: number; y: number }) {
  boot();
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const run = () => {
    try {
      localStorage.setItem(KEY, choice);
    } catch {
      /* ignore */
    }
    apply(choice);
  };
  const start = document.startViewTransition?.bind(document);
  if (!reduced && origin && start) {
    const radius = Math.hypot(
      Math.max(origin.x, window.innerWidth - origin.x),
      Math.max(origin.y, window.innerHeight - origin.y),
    );
    document.documentElement.style.setProperty("--vt-x", `${origin.x}px`);
    document.documentElement.style.setProperty("--vt-y", `${origin.y}px`);
    document.documentElement.style.setProperty("--vt-r", `${radius}px`);
    start(run);
    return;
  }
  run();
}

function subscribe(listener: () => void) {
  boot();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  boot();
  return state;
}

export function useTheme() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  useEffect(() => {
    boot();
    apply(readChoice());
  }, []);

  return {
    choice: snapshot.choice,
    dark: snapshot.dark,
    setChoice: setThemeChoice,
    toggle(origin?: { x: number; y: number }) {
      setThemeChoice(snapshot.dark ? "light" : "dark", origin);
    },
  };
}
