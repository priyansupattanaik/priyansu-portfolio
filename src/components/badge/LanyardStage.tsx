"use client";

import { useEffect, useState, type ComponentType } from "react";

export function LanyardStage() {
  const [Lanyard, setLanyard] = useState<ComponentType | null>(null);

  useEffect(() => {
    let cancelled = false;
    let idleId = 0;
    let timer = 0;
    const load = () => {
      if (cancelled) return;
      void import("./Lanyard").then((mod) => {
        if (!cancelled) setLanyard(() => mod.Lanyard);
      });
    };
    if (typeof window.requestIdleCallback === "function") {
      idleId = window.requestIdleCallback(load, { timeout: 600 });
    } else {
      timer = window.setTimeout(load, 200);
    }
    return () => {
      cancelled = true;
      if (idleId && typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(idleId);
      if (timer) window.clearTimeout(timer);
    };
  }, []);

  if (!Lanyard) return null;
  return <Lanyard />;
}
