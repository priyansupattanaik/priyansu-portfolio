"use client";

import { createContext, useCallback, useContext, useEffect, useSyncExternalStore, type ReactNode } from "react";

export type PortfolioMode = "engineer" | "designer";

type ModeContextValue = {
  mode: PortfolioMode;
  setMode: (next: PortfolioMode) => void;
};

const PortfolioModeContext = createContext<ModeContextValue>({
  mode: "engineer",
  setMode: () => {},
});

const STORAGE_KEY = "portfolio-mode";

function syncUrlMode(next: PortfolioMode) {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  if (next === "designer") {
    url.searchParams.set("mode", "designer");
  } else {
    url.searchParams.delete("mode");
  }
  const target = `${url.pathname}${url.search}${url.hash}`;
  window.history.replaceState(window.history.state, "", target);
}

function getSnapshot(): PortfolioMode {
  if (typeof document === "undefined") return "engineer";
  return document.documentElement.dataset.mode === "designer" ? "designer" : "engineer";
}

function getServerSnapshot(): PortfolioMode {
  return "engineer";
}

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-mode"] });
  return () => observer.disconnect();
}

export function PortfolioModeProvider({ children }: { children: ReactNode }) {
  const mode = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlMode = params.get("mode");
    let initial: PortfolioMode = "engineer";
    if (urlMode === "designer") {
      initial = "designer";
    } else if (urlMode === "engineer") {
      initial = "engineer";
    } else {
      try {
        if (localStorage.getItem(STORAGE_KEY) === "designer") {
          initial = "designer";
        }
      } catch {
        // ignore storage errors
      }
    }
    if (document.documentElement.dataset.mode !== initial) {
      document.documentElement.dataset.mode = initial;
    }
    if (initial === "designer" && urlMode !== "designer") {
      syncUrlMode("designer");
    }
  }, []);

  const setMode = useCallback((next: PortfolioMode) => {
    document.documentElement.dataset.mode = next;
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
    syncUrlMode(next);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  return (
    <PortfolioModeContext.Provider value={{ mode, setMode }}>
      {children}
    </PortfolioModeContext.Provider>
  );
}

export function usePortfolioMode() {
  return useContext(PortfolioModeContext);
}
