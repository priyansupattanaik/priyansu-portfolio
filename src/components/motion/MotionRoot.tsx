"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { triggerHaptic } from "@/lib/haptics";
import { setLenisInstance } from "@/lib/scrollPage";
import { tokenNumber } from "./config";

type Stats = { hidden: number; in: number; done: number; forced: number };

declare global {
  interface Window {
    __motionStats?: Stats;
  }
}

export function MotionRoot() {
  useEffect(() => {
    const reduceQ = window.matchMedia("(prefers-reduced-motion: reduce)");
    const cores = navigator.hardwareConcurrency ?? 8;
    const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
    if (cores <= 4 || mem <= 4) {
      document.documentElement.dataset.lowEnd = "true";
    } else {
      delete document.documentElement.dataset.lowEnd;
    }
    const stats: Stats = { hidden: 0, in: 0, done: 0, forced: 0 };
    const publish = () => {
      if (process.env.NODE_ENV === "production") return;
      stats.hidden = document.querySelectorAll('[data-motion="hidden"]').length;
      stats.in = document.querySelectorAll('[data-motion="in"]').length;
      stats.done = document.querySelectorAll('[data-motion="done"]').length;
      stats.forced = document.querySelectorAll('[data-motion="forced"]').length;
      window.__motionStats = { ...stats };
    };
    const reveals = () => [...document.querySelectorAll<HTMLElement>("[data-reveal]")];
    const forceEl = (el: HTMLElement) => {
      if (el.dataset.motion !== "hidden") return;
      el.dataset.motion = "forced";
      el.style.willChange = "";
    };
    const forceAll = () => {
      reveals().forEach(forceEl);
      publish();
    };
    const forceReached = () => {
      const vh = window.innerHeight;
      for (const el of reveals()) {
        if (el.dataset.motion !== "hidden") continue;
        const box = el.getBoundingClientRect();
        if (box.top < vh && box.bottom > 0) forceEl(el);
      }
      publish();
    };

    const timers = new Map<Element, number>();
    const armSection = (section: Element) => {
      if (timers.has(section)) return;
      const id = window.setTimeout(() => {
        section.querySelectorAll<HTMLElement>('[data-motion="hidden"]').forEach((el) => {
          if (el.getBoundingClientRect().top < window.innerHeight) forceEl(el);
        });
        publish();
      }, 480);
      timers.set(section, id);
    };

    let revealIo: IntersectionObserver | null = null;
    let tallRevealIo: IntersectionObserver | null = null;
    let visibleIo: IntersectionObserver | null = null;

    const arm = () => {
      const reduce = reduceQ.matches;
      if (reduce || typeof IntersectionObserver !== "function") {
        forceAll();
        return;
      }
      const vh = window.innerHeight;
      const line = vh * 1.05;
      const list = reveals();
      // Batch all reads before any writes to avoid layout thrash
      const rects = list.map((el) => el.getBoundingClientRect());
      list.forEach((el, i) => {
        el.dataset.motion = rects[i].top > line ? "hidden" : "done";
      });
      publish();

      const handleRevealEntry = (entry: IntersectionObserverEntry) => {
        const el = entry.target as HTMLElement;
        if (!entry.isIntersecting || el.dataset.motion !== "hidden") return;
        el.dataset.motion = "in";
        el.style.willChange = "transform, opacity";
        const computed = getComputedStyle(el);
        const millis = (value: string) => {
          const amount = Number.parseFloat(value);
          if (!Number.isFinite(amount)) return 0;
          return value.trim().endsWith("ms") ? amount : amount * 1000;
        };
        const wait = millis(computed.animationDelay) + millis(computed.animationDuration) + 80;
        const settle = (event?: Event) => {
          if (event && event.target !== el) return;
          if (el.dataset.motion === "in") el.dataset.motion = "done";
          el.style.willChange = "";
          window.clearTimeout(fallbackTimer);
          el.removeEventListener("animationend", settle);
          el.removeEventListener("transitionend", settle);
        };
        const fallbackTimer = window.setTimeout(settle, Math.max(520, wait));
        el.addEventListener("animationend", settle);
        el.addEventListener("transitionend", settle);
        const section = el.closest("section, footer");
        if (section) armSection(section);
        revealIo?.unobserve(el);
        tallRevealIo?.unobserve(el);
      };

      revealIo = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) handleRevealEntry(entry);
          publish();
        },
        { threshold: 0, rootMargin: "120px 0px 80px 0px" },
      );

      tallRevealIo = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) handleRevealEntry(entry);
          publish();
        },
        { threshold: 0, rootMargin: "0px" },
      );

      // Rects already batched above — reuse them (only hidden elements need observing)
      list.forEach((el, i) => {
        if (el.dataset.motion === "hidden") {
          if (rects[i].height > vh * 0.7) {
            tallRevealIo!.observe(el);
          } else {
            revealIo!.observe(el);
          }
        }
      });

      visibleIo = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          const el = entry.target as HTMLElement;
          if (el.id === "hero") {
            el.dataset.visible = entry.isIntersecting ? "true" : "false";
          }
          if (!entry.isIntersecting || el.dataset.motionWatch !== "true") continue;
          el.querySelectorAll<HTMLElement>('[data-motion="hidden"]').forEach((child) => {
            const box = child.getBoundingClientRect();
            if (box.bottom <= 0 || box.top >= window.innerHeight) return;
            child.dataset.motion = "in";
            child.style.willChange = "transform, opacity";
          });
          armSection(el);
        }
      });
      document.querySelectorAll<HTMLElement>("#hero, section, footer").forEach((el) => {
        if (el.tagName === "SECTION" || el.tagName === "FOOTER") el.dataset.motionWatch = "true";
        if (el.id === "hero") {
          el.dataset.visible = "false";
        }
        visibleIo?.observe(el);
      });

    };

    // Defer arm() to after first paint so it doesn't block LCP render.
    // requestAnimationFrame fires after paint; we nest a second one to ensure
    // the browser has actually painted before we do the layout reads.
    let armFrame = 0;
    armFrame = requestAnimationFrame(() => {
      armFrame = requestAnimationFrame(() => {
        arm();
      });
    });

    const onEnd = (event: AnimationEvent) => {
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      if (target.classList.contains("hero-line") || target.classList.contains("hero-chip") || target.classList.contains("hero-pill") || target.classList.contains("hero-btn") || target.classList.contains("badge-drop") || target.classList.contains("nav-pill") || target.tagName === "path") {
        target.dataset.rest = "true";
      }
      let host: HTMLElement | null = target.dataset.motion === "in" ? target : target.closest<HTMLElement>('[data-motion="in"]');
      while (host) {
        const running = host.getAnimations({ subtree: true }).filter((item) => item.playState === "running");
        if (!running.length && host.dataset.motion === "in") {
          host.dataset.motion = "done";
          host.style.willChange = "";
        }
        host = host.parentElement?.closest<HTMLElement>('[data-motion="in"]') ?? null;
      }
      publish();
    };
    document.addEventListener("animationend", onEnd);

    const loadTimer = window.setTimeout(() => {
      if (reduceQ.matches || typeof IntersectionObserver !== "function") forceAll();
      else forceReached();
    }, 3000);

    const onVisible = () => {
      document.documentElement.dataset.tabHidden = document.hidden ? "true" : "false";
      if (document.visibilityState === "visible") forceReached();
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("pageshow", forceReached);
    window.addEventListener("beforeprint", forceAll);
    let lenis: Lenis | null = null;
    let lenisRaf = 0;
    let lenisPaused = false;
    let lenisWakeUntil = 0;
    let overlayObserver: MutationObserver | null = null;
    let stopLenisListeners: (() => void) | null = null;

    const isOverlayOpen = () =>
      Boolean(
        document.querySelector(
          'dialog[open], #mobile-dock-tray[data-open="true"], .nav-sheet[data-open="true"]',
        ),
      );

    const tickLenis = (time: number) => {
      lenisRaf = 0;
      if (!lenis || lenisPaused || document.hidden) return;
      lenis.raf(time);
      const active =
        lenis.isScrolling ||
        Math.abs(lenis.velocity) > 0.01 ||
        performance.now() < lenisWakeUntil;
      if (active) {
        lenisRaf = requestAnimationFrame(tickLenis);
      }
    };

    const wakeLenis = () => {
      if (!lenis || lenisPaused || document.hidden) return;
      lenisWakeUntil = performance.now() + 260;
      if (!lenisRaf) {
        lenisRaf = requestAnimationFrame(tickLenis);
      }
    };

    const syncLenisPause = () => {
      if (!lenis) return;
      const shouldPause = isOverlayOpen();
      if (shouldPause && !lenisPaused) {
        lenisPaused = true;
        if (lenisRaf) {
          cancelAnimationFrame(lenisRaf);
          lenisRaf = 0;
        }
        lenis.stop();
      } else if (!shouldPause && lenisPaused) {
        lenisPaused = false;
        lenis.start();
        wakeLenis();
      }
    };

    const stopLenis = () => {
      if (lenisRaf) cancelAnimationFrame(lenisRaf);
      lenisRaf = 0;
      stopLenisListeners?.();
      stopLenisListeners = null;
      overlayObserver?.disconnect();
      overlayObserver = null;
      if (lenis) {
        lenis.destroy();
        lenis = null;
      }
      lenisPaused = false;
      setLenisInstance(null, null);
    };

    const startLenis = () => {
      if (lenis || reduceQ.matches || window.location.pathname === "/widget") return;
      lenis = new Lenis({
        lerp: 0.1,
        wheelMultiplier: 0.9,
        smoothWheel: document.documentElement.dataset.lowEnd !== "true",
        syncTouch: false,
      });
      setLenisInstance(lenis, wakeLenis);
      syncLenisPause();
      overlayObserver = new MutationObserver(syncLenisPause);
      const overlayNodes = [
        ...document.querySelectorAll("dialog"),
        document.getElementById("mobile-dock-tray"),
        document.querySelector(".nav-sheet"),
      ].filter((node): node is Element => node instanceof Element);
      for (const node of overlayNodes) {
        overlayObserver.observe(node, {
          attributes: true,
          attributeFilter: node.tagName === "DIALOG" ? ["open"] : ["data-open"],
        });
      }
      window.addEventListener("wheel", wakeLenis, { passive: true });
      window.addEventListener("scroll", wakeLenis, { passive: true });
      window.addEventListener("keydown", wakeLenis);
      window.addEventListener("resize", wakeLenis);
      stopLenisListeners = () => {
        window.removeEventListener("wheel", wakeLenis);
        window.removeEventListener("scroll", wakeLenis);
        window.removeEventListener("keydown", wakeLenis);
        window.removeEventListener("resize", wakeLenis);
      };
    };

    startLenis();

    const onReduce = () => {
      if (reduceQ.matches) {
        forceAll();
        stopLenis();
      } else {
        startLenis();
      }
    };
    reduceQ.addEventListener("change", onReduce);

    const bpDesk = tokenNumber("--bp-desk");
    const drift = tokenNumber("--drift");
    const parallaxMax = tokenNumber("--parallax-max");
    const navScroll = tokenNumber("--nav-scroll");
    const root = document.documentElement;
    let parallaxEls: HTMLElement[] = [];
    const refreshParallax = () => {
      parallaxEls = [...document.querySelectorAll<HTMLElement>("[data-parallax]")];
    };
    refreshParallax();
    let queued = false;
    let scrollRaf = 0;
    let latest = window.scrollY;
    const applyScroll = () => {
      queued = false;
      scrollRaf = 0;
      // Read layout once, then write once (no interleaved reads after writes).
      const innerW = window.innerWidth;
      const wide = innerW >= bpDesk;
      const y = !wide || reduceQ.matches ? 0 : Math.min(latest * drift, parallaxMax);
      const scrolled = latest > navScroll ? "true" : "false";
      if (root.dataset.scrolled !== scrolled) root.dataset.scrolled = scrolled;
      const transform = y > 0 ? `translate3d(0, ${y}px, 0)` : "";
      for (const el of parallaxEls) {
        if (el.style.transform !== transform) el.style.transform = transform;
      }
    };
    const onScroll = () => {
      latest = window.scrollY;
      if (queued) return;
      queued = true;
      scrollRaf = requestAnimationFrame(applyScroll);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", refreshParallax);
    applyScroll();
    publish();

    const onPointerDown = (event: PointerEvent) => {
      if (reduceQ.matches) return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      const interactive = target.closest("a[href], button, .vg-stage-range, input[type='range'], [role='button']");
      if (!interactive || interactive.matches(":disabled, .is-disabled, [aria-disabled='true']")) return;
      triggerHaptic(event.pointerType === "touch" ? 12 : 8);
    };
    document.addEventListener("pointerdown", onPointerDown, { passive: true });

    return () => {
      stopLenis();
      if (armFrame) cancelAnimationFrame(armFrame);
      if (scrollRaf) cancelAnimationFrame(scrollRaf);
      window.clearTimeout(loadTimer);
      revealIo?.disconnect();
      tallRevealIo?.disconnect();
      visibleIo?.disconnect();
      for (const timer of timers.values()) window.clearTimeout(timer);
      document.removeEventListener("animationend", onEnd);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("pageshow", forceReached);
      window.removeEventListener("beforeprint", forceAll);
      reduceQ.removeEventListener("change", onReduce);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", refreshParallax);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, []);

  return null;
}
