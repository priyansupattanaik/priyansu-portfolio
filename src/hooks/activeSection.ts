import { useEffect, useState } from "react";

/** Viewport line used to decide which section is current. */
const MARKER_RATIO = 0.33;

/**
 * Pick the section whose top has crossed a line about one third down the
 * viewport. Later sections win when several have crossed, which matches
 * scrolling down. Scrolling up drops a section as soon as its top falls
 * back below that line.
 */
export function pickActiveSection(ids: readonly string[]): string {
  if (ids.length === 0) return "";
  const marker = window.innerHeight * MARKER_RATIO;
  let current = ids[0];
  for (const id of ids) {
    const el = document.getElementById(id);
    if (!el) continue;
    if (el.getBoundingClientRect().top <= marker) current = id;
  }
  const atBottom =
    window.scrollY > 80 &&
    window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  if (atBottom && ids.includes("contact")) return "contact";
  return current;
}

export function useObservedSection(ids: readonly string[]) {
  const [activeId, setActiveId] = useState(ids[0] ?? "");

  useEffect(() => {
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (elements.length === 0) return;
    const ratios = new Map<string, number>();
    const pick = () => {
      let best = ids[0] ?? "";
      let bestRatio = -1;
      for (const id of ids) {
        const ratio = ratios.get(id) ?? 0;
        if (ratio > bestRatio) {
          bestRatio = ratio;
          best = id;
        }
      }
      const atBottom =
        window.scrollY > 80 &&
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      if (atBottom && ids.includes("contact")) best = "contact";
      setActiveId((prev) => (prev === best ? prev : best));
    };
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          ratios.set((entry.target as HTMLElement).id, entry.isIntersecting ? entry.intersectionRatio : 0);
        }
        pick();
      },
      { rootMargin: "-56px 0px -55% 0px", threshold: [0, 0.1, 0.25, 0.5, 1] },
    );
    elements.forEach((el) => observer.observe(el));
    window.addEventListener("scroll", pick, { passive: true });
    pick();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", pick);
    };
  }, [ids]);

  return activeId;
}

export function useActiveSection(ids: readonly string[]) {
  const [activeId, setActiveId] = useState(ids[0] ?? "");

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const next = pickActiveSection(ids);
      setActiveId((prev) => (prev === next ? prev : next));
    };
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    const observed = document.documentElement;
    const resizeObserver = new ResizeObserver(onScroll);
    resizeObserver.observe(observed);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      resizeObserver.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [ids]);

  return [activeId, setActiveId] as const;
}
