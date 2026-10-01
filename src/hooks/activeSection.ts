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
