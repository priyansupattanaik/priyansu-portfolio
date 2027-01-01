"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { BadgeEnhancer } from "./BadgeEnhancer";
import { BadgeFlipHint } from "./BadgeFlipHint";
import { StaticBadge } from "./StaticBadge";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

const HardwareBadge3D = dynamic(
  () => import("./HardwareBadge3D").then((m) => m.HardwareBadge3D),
  { ssr: false },
);

function canRunHardwareBadge(): boolean {
  if (typeof window === "undefined") return false;
  const desktop = window.matchMedia("(min-width: 1024px)").matches;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lowEnd = document.documentElement.dataset.lowEnd === "true";
  return desktop && !reduced && !lowEnd;
}

export function HeroBadgeStage() {
  const [eligible, setEligible] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [ready, setReady] = useState(false);
  const [cueDismissed, setCueDismissed] = useState(false);

  useEffect(() => {
    const mqDesktop = window.matchMedia("(min-width: 1024px)");
    const mqMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const sync = () => {
      const next = canRunHardwareBadge();
      setEligible(next);
      if (!next) setReady(false);
    };

    sync();
    mqDesktop.addEventListener("change", sync);
    mqMotion.addEventListener("change", sync);

    const attrObserver = new MutationObserver(sync);
    attrObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-low-end"],
    });

    return () => {
      mqDesktop.removeEventListener("change", sync);
      mqMotion.removeEventListener("change", sync);
      attrObserver.disconnect();
    };
  }, []);

  useEffect(() => {
    const dismiss = () => setCueDismissed(true);
    window.addEventListener("carddesk:badge-flip", dismiss);
    window.addEventListener("carddesk:badge-drag", dismiss);
    return () => {
      window.removeEventListener("carddesk:badge-flip", dismiss);
      window.removeEventListener("carddesk:badge-drag", dismiss);
    };
  }, []);

  const active3D = eligible && !fallback;

  useIsomorphicLayoutEffect(() => {
    const hero = document.getElementById("hero");
    const root = document.documentElement;
    if (active3D && ready) {
      hero?.setAttribute("data-hw-badge", "active");
      root.setAttribute("data-hw-badge", "active");
    } else {
      hero?.removeAttribute("data-hw-badge");
      root.removeAttribute("data-hw-badge");
    }
    return () => {
      hero?.removeAttribute("data-hw-badge");
      root.removeAttribute("data-hw-badge");
    };
  }, [active3D, ready]);

  const handleReady = useCallback(() => {
    setReady(true);
  }, []);

  const handleFallback = useCallback(() => {
    setFallback(true);
    setReady(false);
  }, []);

  return (
    <div className="badge-parallax" data-parallax="">
      <div
        className="badge-static-layer"
        data-hw-hidden={active3D && ready ? "true" : "false"}
        aria-hidden={active3D && ready ? true : undefined}
      >
        <StaticBadge />
        <BadgeEnhancer />
      </div>

      {active3D ? (
        <div
          className="hw-badge-layer"
          data-ready={ready ? "true" : "false"}
        >
          <HardwareBadge3D onReady={handleReady} onFallback={handleFallback} />
        </div>
      ) : null}

      <BadgeFlipHint />

      {active3D && ready ? (
        <p
          className="hw-badge-cue"
          data-dismissed={cueDismissed ? "true" : "false"}
          aria-hidden="true"
        >
          Drag to swing · Double-click to flip
        </p>
      ) : null}
    </div>
  );
}
