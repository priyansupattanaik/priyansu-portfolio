"use client";

import { useLayoutEffect } from "react";
import { tokenNumber } from "./config";

type Stats = { hidden: number; in: number; done: number; forced: number };

declare global {
  interface Window {
    __motionStats?: Stats;
  }
}

export function MotionRoot() {
  useLayoutEffect(() => {
    const reduceQ = window.matchMedia("(prefers-reduced-motion: reduce)");
    const stats: Stats = { hidden: 0, in: 0, done: 0, forced: 0 };
    const publish = () => {
      stats.hidden = document.querySelectorAll('[data-motion="hidden"]').length;
      stats.in = document.querySelectorAll('[data-motion="in"]').length;
      stats.done = document.querySelectorAll('[data-motion="done"]').length;
      stats.forced = document.querySelectorAll('[data-motion="forced"]').length;
      window.__motionStats = { ...stats };
    };
    const reveals = () => [...document.querySelectorAll<HTMLElement>("[data-reveal]")];
    const forceEl = (el: HTMLElement) => {
      if (el.dataset.motion !== "hidden" && el.dataset.motion !== "in") return;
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
      }, 2000);
      timers.set(section, id);
    };

    let revealIo: IntersectionObserver | null = null;
    let tallRevealIo: IntersectionObserver | null = null;
    let visibleIo: IntersectionObserver | null = null;
    let navIo: IntersectionObserver | null = null;
    let onHash: (() => void) | null = null;
    let updateActiveNav: (() => void) | null = null;
    let current = "";

    const arm = () => {
      const reduce = reduceQ.matches;
      if (reduce || typeof IntersectionObserver !== "function") {
        forceAll();
        return;
      }
      const line = window.innerHeight * 0.95;
      for (const el of reveals()) {
        el.dataset.motion = el.getBoundingClientRect().top > line ? "hidden" : "done";
      }
      publish();

      const handleRevealEntry = (entry: IntersectionObserverEntry) => {
        const el = entry.target as HTMLElement;
        if (!entry.isIntersecting || el.dataset.motion !== "hidden") return;
        el.dataset.motion = "in";
        el.style.willChange = "transform, opacity";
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
        { threshold: 0.15, rootMargin: "0px 0px -10% 0px" },
      );

      tallRevealIo = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) handleRevealEntry(entry);
          publish();
        },
        { threshold: 0, rootMargin: "0px 0px -10% 0px" },
      );

      const vh = window.innerHeight;
      for (const el of reveals()) {
        if (el.dataset.motion === "hidden") {
          if (el.getBoundingClientRect().height > vh * 0.7) {
            tallRevealIo.observe(el);
          } else {
            revealIo.observe(el);
          }
        }
      }

      visibleIo = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          const el = entry.target as HTMLElement;
          if (el.hasAttribute("data-cover") || el.classList.contains("ticker") || el.id === "hero") {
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
      document.querySelectorAll<HTMLElement>("[data-cover], .ticker, #hero, section, footer").forEach((el) => {
        if (el.tagName === "SECTION" || el.tagName === "FOOTER") el.dataset.motionWatch = "true";
        if (el.hasAttribute("data-cover") || el.classList.contains("ticker") || el.id === "hero") {
          el.dataset.visible = "false";
        }
        visibleIo?.observe(el);
      });

      const getLinks = () => [...document.querySelectorAll<HTMLElement>("[data-nav]")];
      const applyNav = (id: string) => {
        if (id === current) return;
        const allLinks = getLinks();
        if (!id || id === "hero") {
          current = "";
          for (const link of allLinks) {
            link.dataset.active = "false";
            link.removeAttribute("aria-current");
          }
          return;
        }
        if (!allLinks.some((link) => link.dataset.nav === id)) return;
        current = id;
        for (const link of allLinks) {
          const on = link.dataset.nav === id;
          link.dataset.active = on ? "true" : "false";
          if (on) link.setAttribute("aria-current", "true");
          else link.removeAttribute("aria-current");
        }
      };

      const sectionIds = ["work", "experience", "education", "certifications", "skills", "connect", "contact"] as const;
      updateActiveNav = () => {
        const y = window.scrollY;
        const vh = window.innerHeight;
        const docH = document.documentElement.scrollHeight;

        if (y <= 120) {
          applyNav("");
          return;
        }

        if (y + vh >= docH - 50) {
          applyNav("contact");
          return;
        }

        const line = vh * 0.35;
        let found = "";
        for (const id of sectionIds) {
          const sec = document.getElementById(id);
          if (!sec) continue;
          const rect = sec.getBoundingClientRect();
          if (rect.top <= line && rect.bottom > line) {
            found = id;
            break;
          }
        }
        if (found) {
          applyNav(found);
        } else if (y < 400) {
          applyNav("");
        }
      };

      navIo = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            applyNav((entry.target as HTMLElement).closest("section")?.id || "");
          }
        },
        { rootMargin: "-35% 0px -65% 0px", threshold: 0 },
      );
      document.querySelectorAll<HTMLElement>("[data-nav-heading]").forEach((el) => navIo?.observe(el));
      onHash = () => {
        const hash = window.location.hash.replace(/^#/, "");
        if (hash) applyNav(hash);
        else updateActiveNav?.();
      };
      window.addEventListener("hashchange", onHash);
      onHash();
    };

    arm();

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
    const onReduce = () => {
      if (reduceQ.matches) forceAll();
    };
    reduceQ.addEventListener("change", onReduce);

    let queued = false;
    let latest = window.scrollY;
    const applyScroll = () => {
      queued = false;
      const wide = window.innerWidth >= tokenNumber("--bp-desk");
      const y = !wide || reduceQ.matches ? 0 : Math.min(latest * tokenNumber("--drift"), tokenNumber("--parallax-max"));
      document.documentElement.dataset.scrolled = latest > tokenNumber("--nav-scroll") ? "true" : "false";
      document.querySelectorAll<HTMLElement>("[data-parallax]").forEach((el) => {
        el.style.transform = y > 0 ? `translateY(${y}px)` : "";
      });
      updateActiveNav?.();
    };
    const onScroll = () => {
      latest = window.scrollY;
      if (queued) return;
      queued = true;
      requestAnimationFrame(applyScroll);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    applyScroll();
    publish();

    return () => {
      window.clearTimeout(loadTimer);
      revealIo?.disconnect();
      tallRevealIo?.disconnect();
      visibleIo?.disconnect();
      navIo?.disconnect();
      for (const timer of timers.values()) window.clearTimeout(timer);
      document.removeEventListener("animationend", onEnd);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("pageshow", forceReached);
      window.removeEventListener("beforeprint", forceAll);
      reduceQ.removeEventListener("change", onReduce);
      window.removeEventListener("scroll", onScroll);
      if (onHash) window.removeEventListener("hashchange", onHash);
    };
  }, []);

  return null;
}
