"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, type SVGProps } from "react";
import { triggerHaptic } from "@/lib/haptics";
import { navItems, sectionIdFromPath } from "@/lib/sections";

const sectionHref = (id: string) => (id === "hero" ? "/" : `/${id}`);

const railItems = [{ id: "hero", label: "Home" }, ...navItems] as const;
type RailId = (typeof railItems)[number]["id"];

type ItemMetric = {
  id: RailId;
  centerY: number;
};

function supportsGooFilter(): boolean {
  if (typeof window === "undefined") return false;
  return typeof SVGFEGaussianBlurElement !== "undefined" && typeof SVGFEColorMatrixElement !== "undefined";
}

function isLowEndDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  const cores = navigator.hardwareConcurrency ?? 8;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  return cores <= 4 || mem <= 4;
}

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
  const duration = Math.min(820, Math.max(420, 320 + distance * 0.18));
  const start = performance.now();
  const onInterrupt = () => cancelRailScroll();
  stopActiveScroll = () => {
    window.removeEventListener("wheel", onInterrupt);
    window.removeEventListener("touchstart", onInterrupt);
    window.removeEventListener("keydown", onInterrupt);
  };
  window.addEventListener("wheel", onInterrupt, { passive: true });
  window.addEventListener("touchstart", onInterrupt, { passive: true });
  window.addEventListener("keydown", onInterrupt);

  const step = (now: number) => {
    const t = Math.min(1, (now - start) / duration);
    const currentTo = computeTargetTop(target, scrollPad);
    window.scrollTo(0, from + (currentTo - from) * easeInOutCubic(t));
    if (t < 1) activeScrollFrame = requestAnimationFrame(step);
    else cancelRailScroll();
  };
  activeScrollFrame = requestAnimationFrame(step);
}

function RailIcon({ id }: { id: RailId }) {
  const props: SVGProps<SVGSVGElement> = {
    viewBox: "0 0 24 24",
    width: 20,
    height: 20,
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
  const [gooEnabled, setGooEnabled] = useState(false);

  const railRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const metricsRef = useRef<ItemMetric[]>([]);
  const railRectRef = useRef<{ top: number; height: number }>({ top: 0, height: 1 });
  const scrollPadRef = useRef(16);
  const idleRef = useRef(false);
  const scrubbedClickRef = useRef(false);
  const holdTimerRef = useRef(0);
  const hideLabelTimerRef = useRef(0);
  const idleTimerRef = useRef(0);

  const springRef = useRef({
    y: 0,
    vy: 0,
    targetY: 0,
    raf: 0,
    initialized: false,
  });

  const scrubRef = useRef({
    active: false,
    pointerId: -1,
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
    }, 2000);
  }, []);

  const placeLabel = useCallback((id: RailId | null) => {
    if (hideLabelTimerRef.current) {
      window.clearTimeout(hideLabelTimerRef.current);
      hideLabelTimerRef.current = 0;
    }
    if (id) {
      const metric = metricsRef.current.find((item) => item.id === id);
      if (metric && labelRef.current) labelRef.current.style.setProperty("--label-y", `${metric.centerY}px`);
    }
    setLabelId(id);
  }, []);

  const hideLabelSoon = useCallback(() => {
    if (hideLabelTimerRef.current) window.clearTimeout(hideLabelTimerRef.current);
    hideLabelTimerRef.current = window.setTimeout(() => setLabelId(null), 140);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      const reduced = mq.matches;
      setReduceMotion(reduced);
      setGooEnabled(!reduced && !isLowEndDevice() && supportsGooFilter());
    };
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    idleTimerRef.current = window.setTimeout(() => {
      idleRef.current = true;
      setIdle(true);
    }, 2000);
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
    const checkDialogs = () => setSheetOpen(document.querySelector("dialog[open]") !== null);
    checkDialogs();
    const mo = new MutationObserver(checkDialogs);
    mo.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["open"], childList: true });
    return () => mo.disconnect();
  }, []);

  const measureRail = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const trackRect = track.getBoundingClientRect();
    railRectRef.current = { top: trackRect.top, height: Math.max(1, trackRect.height) };
    scrollPadRef.current = Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 16;
    const metrics: ItemMetric[] = [];
    for (let i = 0; i < railItems.length; i += 1) {
      const el = itemRefs.current[i];
      if (!el) continue;
      const r = el.getBoundingClientRect();
      metrics.push({ id: railItems[i].id, centerY: r.top - trackRect.top + r.height / 2 });
    }
    metricsRef.current = metrics;
    if (metrics.length) railRef.current?.setAttribute("data-ready", "true");
  }, []);

  const animateIndicatorTo = useCallback(
    (targetY: number, immediate = false) => {
      const indicator = indicatorRef.current;
      if (!indicator) return;
      const st = springRef.current;
      st.targetY = targetY;
      const snap = immediate || reduceMotion || !gooEnabled || !st.initialized;
      if (snap) {
        if (st.raf) {
          cancelAnimationFrame(st.raf);
          st.raf = 0;
        }
        st.y = targetY;
        st.vy = 0;
        st.initialized = true;
        indicator.style.transform = `translate3d(0, ${targetY}px, 0) scale(1, 1)`;
        return;
      }
      if (st.raf) return;

      let lastTime = performance.now();
      const omega = 22;
      const stiffness = omega * omega;
      const damping = 2 * omega;

      const tick = (now: number) => {
        const dt = Math.min(0.032, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;
        const dx = st.targetY - st.y;
        const ax = stiffness * dx - damping * st.vy;
        st.vy += ax * dt;
        st.y += st.vy * dt;
        const stretchY = 1 + Math.min(0.2, Math.abs(st.vy) * 0.001);
        const squashX = 1 / Math.sqrt(stretchY);
        indicator.style.transform = `translate3d(0, ${st.y.toFixed(2)}px, 0) scale(${squashX.toFixed(3)}, ${stretchY.toFixed(3)})`;
        if (Math.abs(dx) < 0.3 && Math.abs(st.vy) < 0.8) {
          st.y = st.targetY;
          st.vy = 0;
          st.raf = 0;
          indicator.style.transform = `translate3d(0, ${st.targetY.toFixed(2)}px, 0) scale(1, 1)`;
          return;
        }
        st.raf = requestAnimationFrame(tick);
      };
      st.raf = requestAnimationFrame(tick);
    },
    [gooEnabled, reduceMotion],
  );

  const effectiveActiveId = useMemo<RailId>(() => {
    if (pathname.startsWith("/work/")) return "work";
    return activeId;
  }, [activeId, pathname]);

  const activeIndex = useMemo(() => {
    const idx = railItems.findIndex((item) => item.id === effectiveActiveId);
    return idx >= 0 ? idx : 0;
  }, [effectiveActiveId]);

  useEffect(() => {
    measureRail();
    const metric = metricsRef.current[activeIndex];
    if (metric && !scrubRef.current.active) animateIndicatorTo(metric.centerY);
  }, [activeIndex, animateIndicatorTo, measureRail]);

  useEffect(() => cancelRailScroll, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const spring = springRef.current;
    const onResize = () => {
      measureRail();
      const metric = metricsRef.current[activeIndex];
      if (metric && !scrubRef.current.active) animateIndicatorTo(metric.centerY, true);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(track);
    window.addEventListener("orientationchange", onResize);
    window.visualViewport?.addEventListener("resize", onResize);
    return () => {
      ro.disconnect();
      window.removeEventListener("orientationchange", onResize);
      window.visualViewport?.removeEventListener("resize", onResize);
      if (spring.raf) cancelAnimationFrame(spring.raf);
    };
  }, [activeIndex, animateIndicatorTo, measureRail]);

  useEffect(() => {
    const sections = railItems
      .map((item) => ({ id: item.id, el: document.getElementById(item.id) }))
      .filter((entry): entry is { id: RailId; el: HTMLElement } => entry.el !== null);
    if (!sections.length) return;

    const visibleSet = new Set<RailId>();
    const io = new IntersectionObserver(
      (entries) => {
        if (scrubRef.current.active) return;
        for (const entry of entries) {
          const id = entry.target.id as RailId;
          if (entry.isIntersecting) visibleSet.add(id);
          else visibleSet.delete(id);
        }
        const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
        if (atBottom) {
          setActiveId(sections[sections.length - 1].id);
          return;
        }
        if (window.scrollY < 48) {
          setActiveId(sections[0].id);
          return;
        }
        const next = sections.find((section) => visibleSet.has(section.id));
        if (next) setActiveId(next.id);
      },
      { rootMargin: "-8% 0px -84% 0px", threshold: 0 },
    );
    for (const section of sections) io.observe(section.el);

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
      if (atBottom) setActiveId(sections[sections.length - 1].id);
      else if (window.scrollY < 48) setActiveId(sections[0].id);
    };
    const onScroll = () => {
      if (scrollRaf) return;
      scrollRaf = requestAnimationFrame(updateProgress);
    };
    updateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      if (scrollRaf) cancelAnimationFrame(scrollRaf);
    };
  }, [pathname]);

  const navigateToSection = useCallback(
    (id: RailId) => {
      setActiveId(id);
      const target = document.getElementById(id);
      const nextPath = sectionHref(id);
      if (window.location.pathname !== nextPath || window.location.hash) {
        window.history.pushState(null, "", nextPath);
      }
      if (!target) return;
      if (id === "hero") {
        cancelRailScroll();
        window.scrollTo(0, 0);
        return;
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
    if (e.button !== 0 && e.pointerType === "mouse") return;
    bumpIdle();
    measureRail();
    scrubRef.current = { active: false, pointerId: e.pointerId, startY: e.clientY, moved: false, lastIndex: activeIndex };
    if (holdTimerRef.current) window.clearTimeout(holdTimerRef.current);
    holdTimerRef.current = window.setTimeout(() => {
      const { index } = nearestIndexAtClientY(scrubRef.current.startY);
      const item = railItems[index];
      if (item && !scrubRef.current.moved) placeLabel(item.id);
    }, 180);
    const onMove = (ev: PointerEvent) => {
      if (ev.pointerId !== e.pointerId) return;
      onTrackPointerMove({ pointerId: ev.pointerId, clientY: ev.clientY, button: 0, pointerType: ev.pointerType } as React.PointerEvent<HTMLDivElement>);
    };
    const onUp = (ev: PointerEvent) => {
      if (ev.pointerId !== e.pointerId) return;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      finishScrub({ pointerId: ev.pointerId, clientY: ev.clientY } as React.PointerEvent<HTMLDivElement>, false);
    };
    const onCancel = (ev: PointerEvent) => {
      if (ev.pointerId !== e.pointerId) return;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      finishScrub({ pointerId: ev.pointerId, clientY: ev.clientY } as React.PointerEvent<HTMLDivElement>, true);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
  };

  const onTrackPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = scrubRef.current;
    if (s.pointerId !== e.pointerId) return;
    if (!s.moved && Math.abs(e.clientY - s.startY) > 6) {
      s.moved = true;
      s.active = true;
      if (holdTimerRef.current) window.clearTimeout(holdTimerRef.current);
      setScrubbing(true);
      cancelRailScroll();
      const track = trackRef.current;
      if (track && !track.hasPointerCapture(e.pointerId)) track.setPointerCapture(e.pointerId);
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
    animateIndicatorTo(localY, !gooEnabled);
    const item = railItems[index];
    if (item && index !== s.lastIndex) {
      s.lastIndex = index;
      triggerHaptic(8);
      setActiveId(item.id);
      placeLabel(item.id);
    }
  };

  const finishScrub = (e: React.PointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const s = scrubRef.current;
    if (s.pointerId !== e.pointerId) return;
    if (holdTimerRef.current) window.clearTimeout(holdTimerRef.current);
    const track = trackRef.current;
    if (track?.hasPointerCapture(e.pointerId)) track.releasePointerCapture(e.pointerId);
    const wasScrub = s.active;
    s.active = false;
    s.pointerId = -1;
    s.moved = false;
    setScrubbing(false);
    hideLabelSoon();
    if (!wasScrub) return;
    scrubbedClickRef.current = true;
    if (cancelled) {
      const metric = metricsRef.current[activeIndex];
      if (metric) animateIndicatorTo(metric.centerY, !gooEnabled);
      return;
    }
    const { index } = nearestIndexAtClientY(e.clientY);
    const metric = metricsRef.current[index];
    if (metric) animateIndicatorTo(metric.centerY, !gooEnabled);
    const item = railItems[index];
    if (item) {
      triggerHaptic(8);
      navigateToSection(item.id);
    }
  };

  const onItemClick = (e: React.MouseEvent<HTMLAnchorElement>, id: RailId) => {
    bumpIdle();
    if (scrubbedClickRef.current) {
      scrubbedClickRef.current = false;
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
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    const links = itemRefs.current.filter((el): el is HTMLAnchorElement => el !== null);
    if (!links.length) return;
    const current = links.indexOf(document.activeElement as HTMLAnchorElement);
    if (current === -1) return;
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
      data-goo={gooEnabled ? "true" : "false"}
      data-reduce={reduceMotion ? "true" : "false"}
      data-sheet-open={sheetOpen ? "true" : "false"}
      inert={sheetOpen ? true : undefined}
      onFocusCapture={bumpIdle}
    >
      <svg className="rail-svg-defs" width="0" height="0" aria-hidden="true" focusable="false">
        <defs>
          <filter id="rail-goo" x="-50%" y="-50%" width="200%" height="200%" colorInterpolationFilters="sRGB">
            <feGaussianBlur in="SourceGraphic" stdDeviation="4.5" result="blur" />
            <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 16 -6" result="goo" />
          </filter>
        </defs>
      </svg>

      <div
        ref={trackRef}
        className="rail-stage"
        onPointerDown={onTrackPointerDown}
      >
        <div className="rail-backing" aria-hidden="true">
          <span ref={progressRef} className="rail-progress" />
        </div>
        <span ref={indicatorRef} className="rail-blob" aria-hidden="true" />
        <span ref={labelRef} className="rail-float" data-show={labelId ? "true" : "false"}>
          {label}
        </span>
        <nav className="rail-nav" aria-label="Sections" onKeyDown={onRailKeyDown}>
          <ul className="rail-list">
            {railItems.map((item, idx) => {
              const isActive = effectiveActiveId === item.id;
              return (
                <li key={item.id} className="rail-item">
                  <Link
                    ref={(el) => {
                      itemRefs.current[idx] = el;
                    }}
                    href={sectionHref(item.id)}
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
      </div>
    </div>
  );
}
