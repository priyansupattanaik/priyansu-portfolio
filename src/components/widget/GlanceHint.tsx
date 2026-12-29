"use client";

import { useSyncExternalStore } from "react";

type Mode = "pending" | "app" | "ios" | "android" | "other";

function subscribe() {
  return () => {};
}

function mode(): Mode {
  const nav = navigator as Navigator & { standalone?: boolean };
  const installed =
    window.matchMedia("(display-mode: standalone)").matches ||
    window.matchMedia("(display-mode: fullscreen)").matches ||
    nav.standalone === true;
  if (installed) return "app";
  const ua = navigator.userAgent;
  if (/iPad|iPhone|iPod/.test(ua)) return "ios";
  if (/Android/i.test(ua)) return "android";
  return "other";
}

const copy: Record<Exclude<Mode, "pending" | "app">, string> = {
  ios: "In Safari, tap Share, then Add to Home Screen. The icon opens this page.",
  android: "Install the site. Long-press its icon for Widget, Work, and Contact.",
  other: "Install the site from the browser menu. Widget, Work, and Contact are app shortcuts.",
};

export function GlanceHint() {
  const current = useSyncExternalStore(subscribe, mode, () => "pending" as const);
  if (current === "pending" || current === "app") return null;
  return <p className="glance-hint">{copy[current]}</p>;
}
