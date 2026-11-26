"use client";

import { useEffect, useState, type ComponentType } from "react";

export function LanyardStage() {
  const [Lanyard, setLanyard] = useState<ComponentType | null>(null);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    let cancelled = false;
    let requested = false;
    let idleId = 0;
    let timer = 0;
    const load = () => {
      if (cancelled || requested || !desktop.matches) return;
      requested = true;
      desktop.removeEventListener("change", load);
      void import("./Lanyard").then((mod) => {
        if (!cancelled) setLanyard(() => mod.Lanyard);
      });
    };
    desktop.addEventListener("change", load);
    if (typeof window.requestIdleCallback === "function") {
      idleId = window.requestIdleCallback(load, { timeout: 600 });
    } else {
      timer = window.setTimeout(load, 200);
    }
    return () => {
      cancelled = true;
      desktop.removeEventListener("change", load);
      if (idleId && typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(idleId);
      if (timer) window.clearTimeout(timer);
    };
  }, []);

  if (!Lanyard) return null;
  return <Lanyard />;
}
