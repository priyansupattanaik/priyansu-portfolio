import React, { useEffect, useState } from "react";
import { PaletteId, PALETTES } from "./palette-types";
import { PaletteContext } from "./palette-context-instance";

const STORAGE_KEY = "portfolio-palette";

export function PaletteProvider({ children }: { children: React.ReactNode }) {
  const [paletteId, setPaletteIdState] = useState<PaletteId>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY) as PaletteId;
      if (stored && PALETTES.some((p) => p.id === stored)) return stored;
    } catch {
      // ignore
    }
    return "electric-sky";
  });

  const currentPalette = PALETTES.find((p) => p.id === paletteId) || PALETTES[0];

  useEffect(() => {
    const root = document.documentElement;
    const isDark = root.classList.contains("dark");
    const colors = isDark ? currentPalette.dark : currentPalette.light;

    root.style.setProperty("--primary", colors.primary);
    root.style.setProperty("--accent", colors.accent);
    root.style.setProperty("--ring", colors.ring);

    const observer = new MutationObserver(() => {
      const darkNow = root.classList.contains("dark");
      const c = darkNow ? currentPalette.dark : currentPalette.light;
      root.style.setProperty("--primary", c.primary);
      root.style.setProperty("--accent", c.accent);
      root.style.setProperty("--ring", c.ring);
    });

    observer.observe(root, { attributes: true, attributeFilter: ["class"] });

    return () => observer.disconnect();
  }, [currentPalette]);

  const setPaletteId = (id: PaletteId) => {
    setPaletteIdState(id);
    try {
      localStorage.setItem(STORAGE_KEY, id);
    } catch {
      // ignore
    }
  };

  return (
    <PaletteContext.Provider
      value={{
        palette: currentPalette,
        setPaletteId,
        allPalettes: PALETTES,
      }}
    >
      {children}
    </PaletteContext.Provider>
  );
}
