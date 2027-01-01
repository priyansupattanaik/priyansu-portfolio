import type Lenis from "lenis";
import { sectionIdFromPath } from "@/lib/sections";

declare global {
  interface Window {
    __sectionPush?: History["pushState"];
  }
}

type ScrollFeel = "nav" | "rail";

let frame = 0;
let stopListeners: (() => void) | null = null;
let historyBound = false;
let activeLenis: Lenis | null = null;
let wakeLenisFn: (() => void) | null = null;

export function setLenisInstance(instance: Lenis | null, wake?: (() => void) | null) {
  activeLenis = instance;
  wakeLenisFn = wake ?? null;
}

export function getLenisInstance(): Lenis | null {
  return activeLenis;
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - ((-2 * t + 2) ** 3) / 2;
}

function easeOutCubic(t: number) {
  return 1 - (1 - t) ** 3;
}

function scrollPaddingTop() {
  return Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
}

function sectionTop(target: HTMLElement) {
  const pad = scrollPaddingTop();
  const raw = target.getBoundingClientRect().top + window.scrollY - pad;
  const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  return Math.max(0, Math.min(max, raw));
}

export function cancelPageScroll() {
  if (frame) cancelAnimationFrame(frame);
  frame = 0;
  stopListeners?.();
  stopListeners = null;
}

/**
 * The head script saves the browser's pushState before Next.js patches it.
 * The patch treats an outside push as a route restore and resets scroll.
 */
export function pushSectionUrl(path: string) {
  if (window.location.pathname === path && !window.location.hash) return;
  const push = window.__sectionPush ?? window.history.pushState.bind(window.history);
  push(null, "", path);
}

export function scrollPageTo(target: HTMLElement, feel: ScrollFeel = "nav") {
  cancelPageScroll();
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pad = scrollPaddingTop();
  if (activeLenis && !reduce) {
    // Lenis already subtracts scroll-padding and scroll-margin. Adding the
    // padding back leaves the section scroll-margin as the only clearance.
    // A nav sheet pauses Lenis, and scrollTo is ignored until start(). The
    // sheet closes in the same click, so wait until that pause lifts.
    const distance = Math.abs(sectionTop(target) - window.scrollY);
    const duration = Math.min(1.05, Math.max(0.48, distance / 2200));
    let tries = 0;
    const go = () => {
      if (!activeLenis) return;
      if (activeLenis.isStopped && tries < 24) {
        tries += 1;
        frame = requestAnimationFrame(go);
        return;
      }
      if (activeLenis.isStopped) return;
      wakeLenisFn?.();
      activeLenis.scrollTo(target, { offset: pad, duration });
    };
    go();
    return;
  }
  const to = sectionTop(target);
  const from = window.scrollY;
  const distance = Math.abs(to - from);
  if (reduce || distance < 2) {
    window.scrollTo(0, to);
    return;
  }
  const duration = feel === "rail"
    ? Math.min(1100, Math.max(520, distance * 0.3))
    : Math.min(1000, Math.max(520, 380 + distance * 0.22));
  const ease = feel === "rail" ? easeOutCubic : easeInOutCubic;
  const armAt = performance.now() + 160;
  const cancelIfUser = (event: Event) => {
    if (performance.now() < armAt) return;
    if (event instanceof KeyboardEvent) {
      if (!["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(event.key)) return;
    }
    cancelPageScroll();
  };
  stopListeners = () => {
    window.removeEventListener("wheel", cancelIfUser);
    window.removeEventListener("touchstart", cancelIfUser);
    window.removeEventListener("keydown", cancelIfUser);
  };
  window.addEventListener("wheel", cancelIfUser, { passive: true });
  window.addEventListener("touchstart", cancelIfUser, { passive: true });
  window.addEventListener("keydown", cancelIfUser);

  const step = (now: number) => {
    const t = Math.min(1, (now - start) / duration);
    const currentTo = sectionTop(target);
    window.scrollTo(0, from + (currentTo - from) * ease(t));
    if (t < 1) frame = requestAnimationFrame(step);
    else {
      window.scrollTo(0, sectionTop(target));
      cancelPageScroll();
    }
  };
  let start = 0;
  const begin = (now: number) => {
    start = now;
    step(now);
  };
  // Two frames let a just-closed menu release overflow:hidden before scrollTo.
  frame = requestAnimationFrame(() => {
    frame = requestAnimationFrame(begin);
  });
}

export function installSectionHistory() {
  if (historyBound) return;
  historyBound = true;
  window.addEventListener("popstate", () => {
    cancelPageScroll();
    const go = () => {
      const id = sectionIdFromPath(window.location.pathname);
      const target = id ? document.getElementById(id) : null;
      if (!target) return;
      if (activeLenis) {
        wakeLenisFn?.();
        activeLenis.scrollTo(target, { offset: scrollPaddingTop(), immediate: true, force: true });
      } else {
        window.scrollTo(0, sectionTop(target));
      }
    };
    go();
    requestAnimationFrame(go);
  });
}
