"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, type SVGProps } from "react";
import { profile } from "@/content/profile";
import { PixelLogo } from "@/components/ui/PixelLogo";
import { triggerHaptic } from "@/lib/haptics";
import { navItems, sectionIdFromPath } from "@/lib/sections";
import { ThemeToggle } from "./ThemeToggle";

const sectionHref = (id: string) => (id === "hero" ? "/" : `/${id}`);

const railItems = [{ id: "hero", label: "Home" }, ...navItems] as const;
const linkItems = navItems;
type RailId = (typeof railItems)[number]["id"];

type ItemMetric = {
  id: RailId;
  top: number;
  height: number;
  centerY: number;
  size: number;
};

let activeScrollFrame = 0;
let stopActiveScroll: (() => void) | null = null;

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - ((-2 * t + 2) ** 3) / 2;
}

function cancelRailScroll() {
  if (activeScrollFrame) cancelAnimationFrame(activeScrollFrame);
  activeScrollFrame = 0;
  stopActiveScroll?.();
  stopActiveScroll = null;
}

function computeTargetTop(target: HTMLElement, scrollPad: number): number {
  const raw = target.getBoundingClientRect().top + window.scrollY - scrollPad;
  const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  return Math.max(0, Math.min(max, raw));
}

function smoothScrollToSection(target: HTMLElement, scrollPad: number, reduceMotion: boolean) {
  cancelRailScroll();
  const to = computeTargetTop(target, scrollPad);
  const from = window.scrollY;
  const distance = Math.abs(to - from);
  if (reduceMotion || distance < 2) {
    window.scrollTo(0, to);
    return;
  }
  const duration = Math.min(560, Math.max(280, 240 + distance * 0.06));
  const start = performance.now();
  const onWheel = () => cancelRailScroll();
  const onTouch = () => cancelRailScroll();
  const onKey = (event: KeyboardEvent) => {
    if (event.key === "ArrowUp" || event.key === "ArrowDown" || event.key === "PageUp" || event.key === "PageDown" || event.key === "Home" || event.key === "End" || event.key === " ") {
      cancelRailScroll();
    }
  };
  stopActiveScroll = () => {
    window.removeEventListener("wheel", onWheel);
    window.removeEventListener("touchstart", onTouch);
    window.removeEventListener("keydown", onKey);
  };
  window.addEventListener("wheel", onWheel, { passive: true });
  window.addEventListener("touchstart", onTouch, { passive: true });
  window.addEventListener("keydown", onKey);

  const step = (now: number) => {
    const t = Math.min(1, (now - start) / duration);
    window.scrollTo(0, from + (to - from) * easeInOutCubic(t));
    if (t < 1) activeScrollFrame = requestAnimationFrame(step);
    else {
      window.scrollTo(0, computeTargetTop(target, scrollPad));
      cancelRailScroll();
    }
  };
  activeScrollFrame = requestAnimationFrame(step);
}

function RailIcon({ id }: { id: RailId }) {
  const props: SVGProps<SVGSVGElement> = {
    viewBox: "0 0 24 24",
    width: 24,
    height: 24,
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
    className: "rail-icon",
  };
  switch (id) {
    case "hero":
      return (
        <svg {...props}>
          <path d="M4 10.5 12 4l8 6.5" />
          <path d="M6.5 9.8V20h11V9.8" />
          <path d="M10 20v-5h4v5" />
        </svg>
      );
    case "work":
      return (
        <svg {...props}>
          <path d="M12 3.5 3.5 8.5 12 13.5l8.5-5L12 3.5z" />
          <path d="M3.5 12.5 12 17.5l8.5-5" />
          <path d="M3.5 16.5 12 21.5l8.5-5" />
        </svg>
      );
    case "experience":
      return (
        <svg {...props}>
          <rect x="3" y="7" width="18" height="13" rx="2" />
          <path d="M8 7V5.8A1.8 1.8 0 0 1 9.8 4h4.4A1.8 1.8 0 0 1 16 5.8V7" />
          <path d="M3 12h18" />
        </svg>
      );
    case "education":
      return (
        <svg {...props}>
          <path d="M3 10 12 5l9 5-9 5-9-5z" />
          <path d="M7 12.2V16c0 .6 2.2 2.2 5 2.2s5-1.6 5-2.2v-3.8" />
          <path d="M21 10.2V16" />
        </svg>
      );
    case "certifications":
      return (
        <svg {...props}>
          <circle cx="12" cy="9" r="5" />
          <path d="M8.8 13.2 7.2 20.5 12 18l4.8 2.5-1.6-7.3" />
        </svg>
      );
    case "skills":
      return (
        <svg {...props}>
          <path d="M8.5 8 4 12.5 8.5 17" />
          <path d="M15.5 8 20 12.5 15.5 17" />
          <path d="M13 6.5 11 18" />
        </svg>
      );
    case "connect":
      return (
        <svg {...props}>
          <circle cx="6" cy="12" r="2.25" />
          <circle cx="17.5" cy="7" r="2.25" />
          <circle cx="17.5" cy="17" r="2.25" />
          <path d="M8.1 11.2 15.4 8.1" />
          <path d="M8.1 12.8 15.4 15.9" />
        </svg>
      );
    case "contact":
      return (
        <svg {...props}>
          <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
          <path d="m4.5 7.5 7.5 5.5 7.5-5.5" />
        </svg>
      );
    default:
      return null;
  }
}

export function MobileGooeyRail() {
  const pathname = usePathname();
  const [idle, setIdle] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [labelId, setLabelId] = useState<RailId | null>(null);
  const [scrubbing, setScrubbing] = useState(false);
  const [activeId, setActiveId] = useState<RailId>(() => {
    if (pathname.startsWith("/work/")) return "work";
    return sectionIdFromPath(pathname) ?? "hero";
  });
  const [reduceMotion, setReduceMotion] = useState(false);

  const railRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const brandRef = useRef<HTMLAnchorElement>(null);
  const metricsRef = useRef<ItemMetric[]>([]);
  const brandCenterYRef = useRef(22);
  const indicatorSizeRef = useRef(36);
  const railRectRef = useRef<{ top: number; height: number }>({ top: 0, height: 1 });
  const scrollPadRef = useRef(16);
  const idleRef = useRef(false);
  const handledPointerClick = useRef(false);
  const pointerListeners = useRef<AbortController | null>(null);
  const holdTimerRef = useRef(0);
  const hideLabelTimerRef = useRef(0);
  const idleTimerRef = useRef(0);

  const scrubRef = useRef({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    moved: false,
    lastIndex: -1,
  });

  const bumpIdle = useCallback(() => {
    if (idleRef.current) {
      idleRef.current = false;
      setIdle(false);
    }
    if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
    idleTimerRef.current = window.setTimeout(() => {
      idleRef.current = true;
      setIdle(true);
    }, 280);
  }, []);

  const placeLabel = useCallback((id: RailId | null) => {
    if (hideLabelTimerRef.current) {
      window.clearTimeout(hideLabelTimerRef.current);
      hideLabelTimerRef.current = 0;
    }
    if (id && labelRef.current) {
      const y =
        id === "hero"
          ? brandCenterYRef.current
          : metricsRef.current.find((item) => item.id === id)?.centerY;
      if (typeof y === "number") {
        labelRef.current.style.setProperty("--label-y", `${Math.round(y)}px`);
      }
    }
    setLabelId(id);
  }, []);

  const hideLabelSoon = useCallback(() => {
    if (hideLabelTimerRef.current) window.clearTimeout(hideLabelTimerRef.current);
    hideLabelTimerRef.current = window.setTimeout(() => setLabelId(null), 140);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduceMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    idleTimerRef.current = window.setTimeout(() => {
      idleRef.current = true;
      setIdle(true);
    }, 280);
    const onActivity = () => bumpIdle();
    window.addEventListener("scroll", onActivity, { passive: true });
    window.addEventListener("touchstart", onActivity, { passive: true });
    window.addEventListener("pointerdown", onActivity, { passive: true });
    return () => {
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
      window.removeEventListener("scroll", onActivity);
      window.removeEventListener("touchstart", onActivity);
      window.removeEventListener("pointerdown", onActivity);
    };
  }, [bumpIdle]);

  useEffect(() => {
    const checkDialogs = () =>
      setSheetOpen(document.querySelector('dialog[open], .nav-sheet[data-open="true"]') !== null);
    checkDialogs();
    const mo = new MutationObserver(checkDialogs);
    mo.observe(document.body, {
      subtree: true,
      attributes: true,
      attributeFilter: ["open", "data-open"],
      childList: true,
    });
    return () => mo.disconnect();
  }, []);

  const measureRail = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const trackRect = track.getBoundingClientRect();
    railRectRef.current = { top: trackRect.top, height: Math.max(1, trackRect.height) };
    scrollPadRef.current = Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 16;
    if (brandRef.current) {
      const br = brandRef.current.getBoundingClientRect();
      brandCenterYRef.current = br.top - trackRect.top + br.height / 2;
    }
    const metrics: ItemMetric[] = [];
    const elements = [brandRef.current, ...itemRefs.current];
    for (let i = 0; i < railItems.length; i += 1) {
      const el = elements[i];
      if (!el) continue;
      const r = el.getBoundingClientRect();
      const glyph = el.querySelector<HTMLElement>(".rail-glyph");
      const size = glyph ? Math.round(glyph.getBoundingClientRect().height) : 36;
      const centerY = r.top - trackRect.top + r.height / 2;
      metrics.push({
        id: railItems[i].id,
        top: Math.round(centerY - size / 2),
        height: size,
        centerY,
        size,
      });
    }
    if (metrics.length) indicatorSizeRef.current = metrics[0].size;
    metricsRef.current = metrics;
    if (metrics.length) railRef.current?.setAttribute("data-ready", "true");
  }, []);

  const placeIndicator = useCallback((top: number, height: number, visible: boolean) => {
    const indicator = indicatorRef.current;
    if (!indicator) return;
    indicator.style.setProperty("--rail-y", `${Math.round(top)}px`);
    indicator.style.setProperty("--rail-h", `${Math.round(height)}px`);
    indicator.style.setProperty("--rail-opacity", visible ? "1" : "0");
  }, []);

  const effectiveActiveId = useMemo<RailId>(() => {
    if (pathname.startsWith("/work/")) return "work";
    return activeId;
  }, [activeId, pathname]);

  const activeIndex = useMemo(() => railItems.findIndex((item) => item.id === effectiveActiveId), [effectiveActiveId]);

  useEffect(() => {
    measureRail();
    if (activeIndex < 0) {
      placeIndicator(0, 36, false);
      return;
    }
    const metric = metricsRef.current[activeIndex];
    if (metric && !scrubRef.current.active) placeIndicator(metric.top, metric.height, true);
  }, [activeIndex, measureRail, placeIndicator]);

  useEffect(() => {
    window.addEventListener("popstate", cancelRailScroll);
    return () => {
      window.removeEventListener("popstate", cancelRailScroll);
      cancelRailScroll();
      pointerListeners.current?.abort();
      if (holdTimerRef.current) window.clearTimeout(holdTimerRef.current);
      if (hideLabelTimerRef.current) window.clearTimeout(hideLabelTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const onResize = () => {
      measureRail();
      const metric = activeIndex >= 0 ? metricsRef.current[activeIndex] : undefined;
      if (metric && !scrubRef.current.active) placeIndicator(metric.top, metric.height, true);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(track);
    const nav = track.querySelector(".rail-nav");
    nav?.addEventListener("scroll", onResize, { passive: true });
    window.addEventListener("orientationchange", onResize);
    window.visualViewport?.addEventListener("resize", onResize);
    return () => {
      ro.disconnect();
      nav?.removeEventListener("scroll", onResize);
      window.removeEventListener("orientationchange", onResize);
      window.visualViewport?.removeEventListener("resize", onResize);
    };
  }, [activeIndex, measureRail, placeIndicator]);

  useEffect(() => {
    const sections = railItems
      .map((item) => ({ id: item.id, el: document.getElementById(item.id) }))
      .filter((entry): entry is { id: RailId; el: HTMLElement } => entry.el !== null);
    if (!sections.length) return;

    let scrollRaf = 0;
    const updateProgress = () => {
      scrollRaf = 0;
      if (progressRef.current) {
        const scrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const pct = Math.min(1, Math.max(0, window.scrollY / scrollable));
        progressRef.current.style.transform = `scaleY(${pct.toFixed(4)})`;
      }
      if (scrubRef.current.active) return;
      const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
      const pad = Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 16;
      let current = sections[0];
      for (const section of sections) {
        if (section.el.getBoundingClientRect().top <= pad + 2) current = section;
      }
      setActiveId(atBottom ? sections[sections.length - 1].id : current.id);
    };
    const onScroll = () => {
      if (scrollRaf) return;
      scrollRaf = requestAnimationFrame(updateProgress);
    };
    updateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (scrollRaf) cancelAnimationFrame(scrollRaf);
    };
  }, [pathname]);

  const navigateToSection = useCallback(
    (id: RailId) => {
      setActiveId(id);
      const target = document.getElementById(id);
      if (!target) return;
      const nextPath = sectionHref(id);
      if (window.location.pathname !== nextPath || window.location.hash) {
        window.history.pushState(null, "", nextPath);
      }
      smoothScrollToSection(target, scrollPadRef.current, reduceMotion);
    },
    [reduceMotion],
  );

  const nearestIndexAtClientY = useCallback((clientY: number) => {
    const metrics = metricsRef.current;
    if (!metrics.length) return { index: 0, localY: 0 };
    const localY = Math.max(metrics[0].centerY, Math.min(metrics[metrics.length - 1].centerY, clientY - railRectRef.current.top));
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < metrics.length; i += 1) {
      const d = Math.abs(metrics[i].centerY - localY);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    return { index: bestIdx, localY };
  }, []);

  const onTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || !e.isPrimary) return;
    if ((e.target as HTMLElement).closest(".rail-tools")) return;
    const nav = (e.target as Element).closest(".rail-nav");
    if (nav && nav.scrollHeight > nav.clientHeight + 1) return;
    handledPointerClick.current = false;
    pointerListeners.current?.abort();
    const controller = new AbortController();
    pointerListeners.current = controller;
    bumpIdle();
    measureRail();
    scrubRef.current = { active: false, pointerId: e.pointerId, startX: e.clientX, startY: e.clientY, moved: false, lastIndex: activeIndex };
    if (holdTimerRef.current) window.clearTimeout(holdTimerRef.current);
    holdTimerRef.current = window.setTimeout(() => {
      const { index } = nearestIndexAtClientY(scrubRef.current.startY);
      const item = railItems[index];
      if (item && !scrubRef.current.moved) placeLabel(item.id);
    }, 180);
    const end = (ev: PointerEvent) => {
      if (ev.pointerId !== e.pointerId) return;
      if (ev.type === "lostpointercapture" && ev.target !== trackRef.current) return;
      controller.abort();
      finishScrub(ev, ev.type !== "pointerup");
    };
    const { signal } = controller;
    window.addEventListener("pointermove", onTrackPointerMove, { signal });
    window.addEventListener("pointerup", end, { signal });
    window.addEventListener("pointercancel", end, { signal });
    trackRef.current?.addEventListener("lostpointercapture", end, { signal });
  };

  const onTrackPointerMove = (e: PointerEvent) => {
    const s = scrubRef.current;
    if (s.pointerId !== e.pointerId) return;
    if (!s.moved && Math.abs(e.clientY - s.startY) > 6) {
      s.moved = true;
      s.active = true;
      if (holdTimerRef.current) window.clearTimeout(holdTimerRef.current);
      setScrubbing(true);
      cancelRailScroll();
      const track = trackRef.current;
      if (track && !track.hasPointerCapture(e.pointerId)) {
        try {
          track.setPointerCapture(e.pointerId);
        } catch {
          // Ignore synthetic pointers that cannot be captured.
        }
      }
      const start = nearestIndexAtClientY(e.clientY);
      const startItem = railItems[start.index];
      s.lastIndex = start.index;
      if (startItem) {
        setActiveId(startItem.id);
        placeLabel(startItem.id);
      }
    }
    if (!s.active) return;
    const { index, localY } = nearestIndexAtClientY(e.clientY);
    const sz = indicatorSizeRef.current;
    placeIndicator(localY - sz / 2, sz, true);
    const item = railItems[index];
    if (item && index !== s.lastIndex) {
      s.lastIndex = index;
      triggerHaptic(8);
      setActiveId(item.id);
      placeLabel(item.id);
    }
  };

  const finishScrub = (e: PointerEvent, cancelled: boolean) => {
    const s = scrubRef.current;
    if (s.pointerId !== e.pointerId) return;
    if (holdTimerRef.current) window.clearTimeout(holdTimerRef.current);
    const track = trackRef.current;
    if (track?.hasPointerCapture(e.pointerId)) {
      try {
        track.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if capture already released.
      }
    }
    const wasScrub = s.active;
    s.active = false;
    s.pointerId = -1;
    s.moved = false;
    setScrubbing(false);
    hideLabelSoon();
    if (!wasScrub) {
      // A touch immediately after scrubbing can reach pointerup without a native click.
      if (cancelled || e.pointerType !== "touch" || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (Math.hypot(e.clientX - s.startX, e.clientY - s.startY) > 10) return;
      const link = (e.target as Element | null)?.closest(".rail-link");
      const item = link === brandRef.current ? railItems[0] : linkItems[itemRefs.current.indexOf(link as HTMLAnchorElement)];
      if (!item || !document.getElementById(item.id)) return;
      handledPointerClick.current = true;
      triggerHaptic(8);
      placeLabel(null);
      navigateToSection(item.id);
      return;
    }
    handledPointerClick.current = true;
    if (cancelled) {
      setActiveId(activeId);
      const metric = metricsRef.current[activeIndex];
      if (metric) placeIndicator(metric.top, metric.height, true);
      return;
    }
    const { index } = nearestIndexAtClientY(e.clientY);
    const metric = metricsRef.current[index];
    if (metric) placeIndicator(metric.top, metric.height, true);
    const item = railItems[index];
    if (item) {
      triggerHaptic(8);
      navigateToSection(item.id);
    }
  };

  const onItemClick = (e: React.MouseEvent<HTMLAnchorElement>, id: RailId) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    bumpIdle();
    if (handledPointerClick.current && e.detail > 0) {
      handledPointerClick.current = false;
      e.preventDefault();
      return;
    }
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    triggerHaptic(8);
    placeLabel(null);
    navigateToSection(id);
  };

  const onRailKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    bumpIdle();
    if (e.key === "Escape") {
      if (!labelId) return;
      e.preventDefault();
      setLabelId(null);
      return;
    }
    const links = [brandRef.current, ...itemRefs.current].filter((el): el is HTMLAnchorElement => el !== null);
    if (!links.length) return;
    const current = links.indexOf(document.activeElement as HTMLAnchorElement);
    if (current === -1) return;
    if (e.key === "Home") {
      e.preventDefault();
      links[0].focus();
      return;
    }
    if (e.key === "End") {
      e.preventDefault();
      links[links.length - 1].focus();
      return;
    }
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    const next = (current + (e.key === "ArrowDown" ? 1 : -1) + links.length) % links.length;
    links[next].focus();
  };

  const label = labelId ? railItems.find((item) => item.id === labelId)?.label ?? "" : "";

  return (
    <div
      ref={railRef}
      className="mobile-rail-root"
      data-scrub={scrubbing ? "true" : "false"}
      data-idle={idle && !labelId ? "true" : "false"}
      data-reduce={reduceMotion ? "true" : "false"}
      data-at={effectiveActiveId}
      data-sheet-open={sheetOpen ? "true" : "false"}
      inert={sheetOpen ? true : undefined}
      onFocusCapture={bumpIdle}
      onKeyDown={onRailKeyDown}
    >
      <div
        ref={trackRef}
        className="rail-stage"
        onPointerDown={onTrackPointerDown}
        onDragStart={(e) => e.preventDefault()}
      >
        <div className="rail-backing" aria-hidden="true">
          <span ref={progressRef} className="rail-progress" />
        </div>
        <span ref={indicatorRef} className="rail-blob" aria-hidden="true" />
        <span ref={labelRef} className="rail-float" data-show={labelId ? "true" : "false"}>
          {label}
        </span>
        <Link
          ref={brandRef}
          href={pathname === "/" ? "#hero" : sectionHref("hero")}
          prefetch={false}
          draggable={false}
          className="rail-link rail-brand"
          data-active={effectiveActiveId === "hero" ? "true" : "false"}
          aria-current={effectiveActiveId === "hero" ? "location" : undefined}
          aria-label="Priyansu Pattanaik, home"
          onClick={(e) => onItemClick(e, "hero")}
        >
          <PixelLogo className="rail-mark" decorative />
        </Link>
        <nav className="rail-nav" aria-label="Sections">
          <ul className="rail-list">
            {linkItems.map((item, idx) => {
              const isActive = effectiveActiveId === item.id;
              return (
                <li key={item.id} className="rail-item">
                  <Link
                    ref={(el) => {
                      itemRefs.current[idx] = el;
                    }}
                    href={pathname === "/" ? `#${item.id}` : sectionHref(item.id)}
                    prefetch={false}
                    draggable={false}
                    className="rail-link"
                    data-nav={item.id}
                    data-active={isActive ? "true" : "false"}
                    aria-current={isActive ? "location" : undefined}
                    aria-label={item.label}
                    onClick={(e) => onItemClick(e, item.id)}
                  >
                    <span className="rail-glyph">
                      <RailIcon id={item.id} />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="rail-tools">
          <ThemeToggle />
          <a className="rail-link rail-mail" href={`mailto:${profile.email}`} draggable={false} aria-label="Email me">
            <span className="rail-glyph">
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="rail-icon">
                <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
                <path d="m4.5 7.5 7.5 5.5 7.5-5.5" />
              </svg>
            </span>
          </a>
        </div>
      </div>
    </div>
  );
}
