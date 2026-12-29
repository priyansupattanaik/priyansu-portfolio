"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { sectionIdFromPath } from "@/lib/sections";
import { getLenisInstance } from "@/lib/scrollPage";

const positions = new Map<string, number>();

function jumpTo(y: number) {
  const lenis = getLenisInstance();
  // force applies the jump even while a menu has paused Lenis.
  if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
  else window.scrollTo(0, y);
}

function scrollToElement(id: string) {
  if (id === "hero") {
    jumpTo(0);
    return;
  }
  const target = document.getElementById(id);
  if (!target) return;
  const pad = Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  const raw = target.getBoundingClientRect().top + window.scrollY - pad;
  const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  jumpTo(Math.max(0, Math.min(max, raw)));
}

/** Next can reset scroll to the top after the first jump. Keep settling until the section holds. */
function settleOn(id: string) {
  let tries = 0;
  let stopped = false;
  let frame = 0;
  const stop = (event: Event) => {
    if (event instanceof KeyboardEvent) {
      const scrolls = event.key === " " || event.key === "PageUp" || event.key === "PageDown" || event.key === "Home" || event.key === "End" || event.key.startsWith("Arrow");
      if (!scrolls) return;
    }
    stopped = true;
  };
  const clear = () => {
    stopped = true;
    if (frame) cancelAnimationFrame(frame);
    window.removeEventListener("wheel", stop);
    window.removeEventListener("touchstart", stop);
    window.removeEventListener("keydown", stop);
  };
  window.addEventListener("wheel", stop, { passive: true });
  window.addEventListener("touchstart", stop, { passive: true });
  window.addEventListener("keydown", stop);
  const tick = () => {
    if (!stopped) scrollToElement(id);
    const target = document.getElementById(id);
    const pad = Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const top = target?.getBoundingClientRect().top ?? 0;
    const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const parked = Math.abs(top - pad) <= 32 || window.scrollY >= max - 2;
    tries += 1;
    if (stopped || parked || tries > 24) {
      clear();
      return;
    }
    frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);
  return clear;
}

export function RouteScroll() {
  const pathname = usePathname();
  const prev = useRef<string | null>(null);

  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    const onPop = () => {
      document.documentElement.dataset.restore = "true";
    };
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest("a");
      const href = link?.getAttribute("href") || "";
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("http")) return;
      positions.set(window.location.pathname, window.scrollY);
    };
    window.addEventListener("popstate", onPop);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("popstate", onPop);
      document.removeEventListener("click", onClick);
    };
  }, []);

  useEffect(() => {
    const restore = document.documentElement.dataset.restore === "true";
    document.documentElement.dataset.restore = "false";
    let cancel = () => {};

    if (prev.current === null) {
      prev.current = pathname;
      const initialSection = sectionIdFromPath(pathname);
      if (initialSection && initialSection !== "hero") {
        cancel = settleOn(initialSection);
      }
      return () => cancel();
    }

    if (prev.current === pathname) {
      const same = sectionIdFromPath(pathname);
      if (same && same !== "hero") cancel = settleOn(same);
      return () => cancel();
    }

    const prevSection = sectionIdFromPath(prev.current);
    const nextSection = sectionIdFromPath(pathname);
    prev.current = pathname;

    // Both routes are sections on the HomePage (e.g. `/` <-> `/experience`).
    if (prevSection && nextSection) {
      if (restore) {
        cancel = settleOn(nextSection);
      }
      return () => cancel();
    }

    // Navigating from a non-home route (e.g. `/work/copilot`) to a home section (e.g. `/experience`).
    if (nextSection) {
      if (nextSection === "hero") {
        jumpTo(restore ? positions.get(pathname) ?? 0 : 0);
      } else {
        cancel = settleOn(nextSection);
      }
      return () => cancel();
    }

    jumpTo(restore ? positions.get(pathname) ?? 0 : 0);
    return () => cancel();
  }, [pathname]);

  return null;
}
