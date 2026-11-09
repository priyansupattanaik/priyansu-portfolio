"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

const positions = new Map<string, number>();

export function RouteScroll() {
  const pathname = usePathname();
  const prev = useRef(pathname);

  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    const onPop = () => {
      document.documentElement.dataset.restore = "true";
    };
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest("a");
      const href = link?.getAttribute("href") || "";
      if (!href || href.startsWith("#") || href.startsWith("/#") || href.startsWith("mailto:")) return;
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
    if (prev.current === pathname) return;
    const restore = document.documentElement.dataset.restore === "true";
    document.documentElement.dataset.restore = "false";
    window.scrollTo(0, restore ? positions.get(pathname) ?? 0 : 0);
    prev.current = pathname;
  }, [pathname]);

  return null;
}
