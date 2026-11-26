"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { profile } from "@/content/profile";
import { navItems } from "@/lib/sections";
import { PixelLogo } from "@/components/ui/PixelLogo";
import { Button } from "@/components/ui/Button";
import { triggerHaptic } from "@/lib/haptics";
import { ThemeToggle } from "./ThemeToggle";

function ArrowIcon() {
  return (
    <svg className="nav-row-arrow" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d="M5 3l5 5-5 5" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg className="nav-email-ico" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  );
}

let scrollFrame = 0;
let stopScroll: (() => void) | null = null;

function easeInOut(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - ((-2 * t + 2) ** 3) / 2;
}

function sectionTop(target: HTMLElement) {
  const pad = Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  const raw = target.getBoundingClientRect().top + window.scrollY - pad;
  const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  return Math.max(0, Math.min(max, raw));
}

function cancelSectionScroll() {
  if (scrollFrame) cancelAnimationFrame(scrollFrame);
  scrollFrame = 0;
  stopScroll?.();
  stopScroll = null;
}

function scrollToSection(target: HTMLElement) {
  cancelSectionScroll();
  const to = sectionTop(target);
  const from = window.scrollY;
  const distance = Math.abs(to - from);
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || distance < 2) {
    window.scrollTo(0, to);
    return;
  }
  const duration = Math.min(1000, Math.max(520, 380 + distance * 0.22));
  const start = performance.now();
  const onWheel = () => cancelSectionScroll();
  const onTouch = () => cancelSectionScroll();
  const onKey = (event: KeyboardEvent) => {
    if (event.key === "ArrowUp" || event.key === "ArrowDown" || event.key === "PageUp" || event.key === "PageDown" || event.key === "Home" || event.key === "End" || event.key === " ") {
      cancelSectionScroll();
    }
  };
  stopScroll = () => {
    window.removeEventListener("wheel", onWheel);
    window.removeEventListener("touchstart", onTouch);
    window.removeEventListener("keydown", onKey);
  };
  window.addEventListener("wheel", onWheel, { passive: true });
  window.addEventListener("touchstart", onTouch, { passive: true });
  window.addEventListener("keydown", onKey);
  const step = (now: number) => {
    const t = Math.min(1, (now - start) / duration);
    const currentTo = sectionTop(target);
    window.scrollTo(0, from + (currentTo - from) * easeInOut(t));
    if (t < 1) scrollFrame = requestAnimationFrame(step);
    else cancelSectionScroll();
  };
  scrollFrame = requestAnimationFrame(step);
}

const sectionHref = (id: string) => (id === "hero" ? "/" : `/${id}`);
const MOBILE_RAIL_MQ = "(max-width: 768px), (max-width: 960px) and (max-height: 500px)";
const MobileGooeyRail = dynamic(
  () => import("./MobileGooeyRail").then((mod) => mod.MobileGooeyRail),
  { ssr: false },
);

export function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [mobileRail, setMobileRail] = useState(false);
  const root = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const links = useRef<HTMLElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  const lockScroll = (on: boolean) => {
    document.documentElement.classList.toggle("menu-open", on);
    document.body.classList.toggle("menu-open", on);
  };

  const close = useCallback((restoreFocus: boolean) => {
    setOpen(false);
    lockScroll(false);
    if (restoreFocus) menuButton.current?.focus();
  }, []);

  // Open/close side effects: scroll lock and initial focus.
  useEffect(() => {
    lockScroll(open);
    if (open) {
      const first = sheet.current?.querySelector<HTMLElement>("a[href]");
      requestAnimationFrame(() => first?.focus());
    }
  }, [open]);

  // Leaving the collapsed layout closes the sheet.
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1023px)");
    const onChange = () => {
      if (!mq.matches) close(false);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [close]);

  // Gate the mobile gooey rail to <= 768px and landscape phones so desktop never loads it.
  useEffect(() => {
    const mq = window.matchMedia(MOBILE_RAIL_MQ);
    const update = () => {
      setMobileRail(mq.matches);
      if (mq.matches) close(false);
    };
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [close]);

  // Esc closes; Tab cycles through toggle + sheet only.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close(true);
        return;
      }
      if (event.key !== "Tab") return;
      const items = [
        menuButton.current,
        ...(sheet.current?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])") ?? []),
      ].filter((el): el is HTMLElement => !!el);
      if (!items.length) return;
      const index = items.indexOf(document.activeElement as HTMLElement);
      event.preventDefault();
      const next = index === -1 ? 0 : (index + (event.shiftKey ? -1 : 1) + items.length) % items.length;
      items[next].focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  // Highlight active section cleanly based on scroll position (or route on subpages).
  const placeIndicator = useCallback(() => {
    const nav = links.current;
    const host = root.current;
    if (!nav || !host) return;

    const wide = window.matchMedia("(min-width: 1024px)").matches && nav.offsetParent !== null;
    const tabs = [...nav.querySelectorAll<HTMLElement>(".nav-link")];
    const points = tabs.flatMap((link) => {
      const id = link.dataset.nav;
      const section = id ? document.getElementById(id) : null;
      if (!id || !section) return [];
      return [{
        id,
        link,
        top: section.getBoundingClientRect().top + window.scrollY,
        left: wide ? link.offsetLeft : 0,
        width: wide ? link.offsetWidth : 0,
      }];
    });

    const clear = () => {
      nav.style.setProperty("--nav-opacity", "0");
      nav.style.setProperty("--nav-w", "0px");
      nav.removeAttribute("data-active");
      for (const el of host.querySelectorAll<HTMLElement>("[data-nav]")) {
        el.dataset.active = "false";
        el.removeAttribute("aria-current");
      }
    };

    const brand = host.querySelector<HTMLElement>(".nav-brand");

    // Subpages like `/work/[slug]` do not have home sections in the DOM.
    if (!points.length) {
      const activeId = pathname.startsWith("/work/") ? "work" : null;
      if (!activeId) {
        clear();
        brand?.removeAttribute("aria-current");
        return;
      }
      brand?.removeAttribute("aria-current");
      const activeTab = tabs.find((t) => t.dataset.nav === activeId);
      if (wide && activeTab) {
        nav.style.setProperty("--nav-x", `${activeTab.offsetLeft}px`);
        nav.style.setProperty("--nav-w", `${activeTab.offsetWidth}px`);
        nav.style.setProperty("--nav-opacity", "1");
        nav.dataset.active = "true";
      } else {
        nav.style.setProperty("--nav-opacity", "0");
      }
      for (const el of host.querySelectorAll<HTMLElement>("[data-nav]")) {
        const here = el.dataset.nav === activeId;
        el.dataset.active = here ? "true" : "false";
        if (here) el.setAttribute("aria-current", "true");
        else el.removeAttribute("aria-current");
      }
      return;
    }

    const pad = Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const marker = window.scrollY + pad;
    const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    let index = -1;
    if (atEnd) {
      index = points.length - 1;
    } else {
      for (let i = 0; i < points.length; i += 1) {
        if (points[i].top <= marker + 0.5) index = i;
      }
    }

    if (index < 0) {
      clear();
      brand?.setAttribute("aria-current", "true");
      return;
    }

    brand?.removeAttribute("aria-current");
    const current = points[index];
    if (wide) {
      nav.style.setProperty("--nav-x", `${current.left}px`);
      nav.style.setProperty("--nav-w", `${current.width}px`);
      nav.style.setProperty("--nav-opacity", "1");
      nav.dataset.active = "true";
    } else {
      nav.style.setProperty("--nav-opacity", "0");
      nav.removeAttribute("data-active");
    }

    for (const el of host.querySelectorAll<HTMLElement>("[data-nav]")) {
      const here = el.dataset.nav === current.id;
      el.dataset.active = here ? "true" : "false";
      if (here) el.setAttribute("aria-current", "true");
      else el.removeAttribute("aria-current");
    }
  }, [pathname]);

  useEffect(() => cancelSectionScroll, []);

  useEffect(() => {
    const nav = links.current;
    const host = root.current;
    if (!nav || !host) return;
    const supportsTimeline = typeof CSS !== "undefined" && CSS.supports("animation-timeline", "scroll()");
    let queued = false;

    const updateProgressFallback = () => {
      if (supportsTimeline || !progressRef.current) return;
      const scrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(1, Math.max(0, window.scrollY / scrollable));
      progressRef.current.style.transform = `scaleX(${pct})`;
    };

    const onScroll = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        updateProgressFallback();
        placeIndicator();
      });
    };

    placeIndicator();
    updateProgressFallback();

    const ro = new ResizeObserver(() => {
      placeIndicator();
    });
    ro.observe(nav);
    for (const link of nav.querySelectorAll<HTMLElement>(".nav-link")) {
      const section = link.dataset.nav ? document.getElementById(link.dataset.nav) : null;
      if (section) ro.observe(section);
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", placeIndicator);
    window.addEventListener("hashchange", placeIndicator);
    void document.fonts?.ready.then(() => {
      placeIndicator();
    });

    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", placeIndicator);
      window.removeEventListener("hashchange", placeIndicator);
    };
  }, [placeIndicator]);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    triggerHaptic(8);
    if (open) close(false);
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    const nextPath = sectionHref(id);
    if (window.location.pathname !== nextPath || window.location.hash) {
      window.history.pushState(null, "", nextPath);
    }
    requestAnimationFrame(() => {
      scrollToSection(target);
      placeIndicator();
    });
  };

  return (
    <>
      {mobileRail ? <MobileGooeyRail /> : null}
      <div ref={progressRef} className="scroll-progress" aria-hidden="true" />
      <header ref={root} className="nav-root" data-menu={open ? "open" : "closed"}>
        <div className="nav-scrim" data-open={open ? "true" : "false"} aria-hidden="true" onClick={() => close(true)} />
        <div className="lift nav-bar" data-sh="4" data-r="pill">
          <span className="lift-s" data-shadow="" aria-hidden="true" />
          <div className="lift-f nav-face">
            <Link className="nav-brand" href={sectionHref("hero")} prefetch={false} aria-label="Priyansu Pattanaik, home" aria-current={pathname === "/" ? "true" : undefined} onClick={(e) => handleNavClick(e, "hero")}>
              <PixelLogo className="nav-mark" />
            </Link>
            <span className="nav-sep" aria-hidden="true" />
            <nav ref={links} className="nav-links" aria-label="Sections">
              <span className="nav-indicator" aria-hidden="true" />
              {navItems.map((item) => (
                <Link key={item.id} className="nav-link" href={sectionHref(item.id)} prefetch={false} data-nav={item.id} onClick={(e) => handleNavClick(e, item.id)}>
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="nav-actions">
              <ThemeToggle />
              <Button href={`mailto:${profile.email}`} tone="cobalt" className="nav-email">
                <MailIcon />
                <span className="nav-email-label">Email me</span>
              </Button>
              <button
                ref={menuButton}
                className="nav-menu"
                type="button"
                aria-controls="mobile-nav"
                aria-expanded={open}
                aria-label={open ? "Close menu" : "Open menu"}
                onClick={() => {
                  triggerHaptic(8);
                  if (open) close(false);
                  else setOpen(true);
                }}
              >
                <span />
                <span />
                <span />
              </button>
            </div>
          </div>
        </div>
        <div
          ref={sheet}
          id="mobile-nav"
          className="nav-sheet"
          data-open={open ? "true" : "false"}
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
          inert={open ? undefined : true}
        >
          {navItems.map((item, index) => (
            <Link key={item.id} className="nav-row" href={sectionHref(item.id)} prefetch={false} data-nav={item.id} onClick={(e) => handleNavClick(e, item.id)}>
              <span className="nav-row-index" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              <span className="nav-row-label">{item.label}</span>
              <ArrowIcon />
            </Link>
          ))}
          <a className="nav-row nav-row-cta" href={`mailto:${profile.email}`} onClick={() => close(false)}>
            Email me
          </a>
        </div>
      </header>
    </>
  );
}
