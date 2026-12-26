"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";

const DynamicLanyard3D = dynamic(
  () => import("./Lanyard3D").then((m) => m.Lanyard3D),
  { ssr: false },
);

function supportsWebGL2(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGL2RenderingContext && canvas.getContext("webgl2"),
    );
  } catch {
    return false;
  }
}

export function LanyardStage() {
  const [enable3D, setEnable3D] = useState(false);
  const [ready, setReady] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      const ok = !reducedQuery.matches && supportsWebGL2();
      setEnable3D(ok);
      if (!ok) {
        setReady(false);
      }
    };
    sync();
    reducedQuery.addEventListener("change", sync);
    return () => reducedQuery.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const onFlip = () => {
      const badge = document.querySelector<HTMLElement>("[data-badge]");
      if (badge) {
        setFlipped(badge.dataset.flipped === "true");
      }
    };
    window.addEventListener("carddesk:badge-flip", onFlip);
    return () => window.removeEventListener("carddesk:badge-flip", onFlip);
  }, []);

  useEffect(() => {
    if (enable3D && ready && !contextLost) {
      document.documentElement.dataset.badge3d = "ready";
    } else {
      delete document.documentElement.dataset.badge3d;
    }
    return () => {
      delete document.documentElement.dataset.badge3d;
    };
  }, [enable3D, ready, contextLost]);

  const handleToggleFlip = useCallback(() => {
    const badge = document.querySelector<HTMLElement>("[data-badge]");
    if (!badge) {
      setFlipped((prev) => !prev);
      return;
    }
    const next = badge.dataset.flipped !== "true";
    badge.dataset.flipped = next ? "true" : "false";
    badge.querySelector(".badge-front")?.setAttribute("aria-hidden", next ? "true" : "false");
    badge.querySelector(".badge-back")?.setAttribute("aria-hidden", next ? "false" : "true");
    setFlipped(next);
    window.dispatchEvent(
      new CustomEvent("carddesk:badge-flip", { detail: { flipped: next } }),
    );
  }, []);

  const handleReady = useCallback(() => {
    setReady(true);
  }, []);

  const handleContextLost = useCallback(() => {
    setContextLost(true);
    setReady(false);
  }, []);

  if (!enable3D || contextLost) return null;

  return (
    <div
      className="lanyard-3d-layer"
      data-ready={ready ? "true" : "false"}
      aria-hidden="true"
    >
      <DynamicLanyard3D
        flipped={flipped}
        onToggleFlip={handleToggleFlip}
        onReady={handleReady}
        onContextLost={handleContextLost}
      />
    </div>
  );
}
