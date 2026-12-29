"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { sectionIdFromPath } from "@/lib/sections";
import { getLenisInstance } from "@/lib/scrollPage";

const positions = new Map<string, number>();

function jumpTo(y: number) {
  const lenis = getLenisInstance();
  if (lenis) lenis.scrollTo(y, { immediate: true });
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

    if (prev.current === null) {
      prev.current = pathname;
      const initialSection = sectionIdFromPath(pathname);
      if (initialSection && initialSection !== "hero") {
        requestAnimationFrame(() => scrollToElement(initialSection));
      }
      return;
    }

    if (prev.current === pathname) return;

    const prevSection = sectionIdFromPath(prev.current);
    const nextSection = sectionIdFromPath(pathname);
    prev.current = pathname;

    // Both routes are sections on the HomePage (e.g. `/` <-> `/experience`).
    if (prevSection && nextSection) {
      if (restore) {
        requestAnimationFrame(() => scrollToElement(nextSection));
      }
      return;
    }

    // Navigating from a non-home route (e.g. `/work/copilot`) to a home section (e.g. `/experience`).
    if (nextSection) {
      if (nextSection === "hero") {
        jumpTo(restore ? positions.get(pathname) ?? 0 : 0);
      } else {
        requestAnimationFrame(() => scrollToElement(nextSection));
      }
      return;
    }

    jumpTo(restore ? positions.get(pathname) ?? 0 : 0);
  }, [pathname]);

  return null;
}
