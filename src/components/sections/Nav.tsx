"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { profile } from "@/content/profile";
import { navItems } from "@/lib/sections";
import { PixelLogo } from "@/components/ui/PixelLogo";
import { Button } from "@/components/ui/Button";
import { navIndicatorT } from "@/lib/machines/navIndicator";
import { ThemeToggle } from "./ThemeToggle";

function ArrowIcon() {
  return (
    <svg className="nav-row-arrow" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d="M5 3l5 5-5 5" />
    </svg>
  );
}

function NavIcon({ id }: { id: string }) {
  const props = { viewBox: "0 0 24 24", fill: "none", "aria-hidden": true as const, focusable: false as const, className: "nav-ico" };
  if (id === "work") {
    return (
      <svg {...props}>
        <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
        <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
        <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
        <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
      </svg>
    );
  }
  if (id === "experience") {
    return (
      <svg {...props}>
        <rect x="3" y="7" width="18" height="13" rx="2" />
        <path d="M8 7V5.8A1.8 1.8 0 0 1 9.8 4h4.4A1.8 1.8 0 0 1 16 5.8V7" />
        <path d="M3 12.5h18" />
      </svg>
    );
  }
  if (id === "education") {
    return (
      <svg {...props}>
        <path d="M3 10 12 5l9 5-9 5-9-5Z" />
        <path d="M7.5 12.4V16c1.3 1.2 2.9 1.8 4.5 1.8s3.2-.6 4.5-1.8v-3.6" />
        <path d="M21 10v5.5" />
      </svg>
    );
  }
  if (id === "certifications") {
    return (
      <svg {...props}>
        <rect x="5" y="3" width="14" height="18" rx="2" />
        <path d="M8.5 8h7M8.5 12h4.5" />
        <circle cx="15.25" cy="16.25" r="2.15" />
      </svg>
    );
  }
  if (id === "skills") {
    return (
      <svg {...props}>
        <path d="m9 8-4 4 4 4" />
        <path d="m15 8 4 4-4 4" />
        <path d="m13 6-2 12" />
      </svg>
    );
  }
  if (id === "connect") {
    return (
      <svg {...props}>
        <circle cx="9" cy="8" r="3" />
        <circle cx="17" cy="9.25" r="2.15" />
        <path d="M3.6 19v-.8A3.8 3.8 0 0 1 7.4 14.4h3.2a3.8 3.8 0 0 1 3.8 3.8v.8" />
        <path d="M16 14.6a3.2 3.2 0 0 1 3.2 3.2V19" />
      </svg>
    );
  }
  return (
    <svg {...props}>
      <path d="M21.5 4.5 10.8 15.2" />
      <path d="M21.5 4.5 14.6 20l-3.8-4.8-5.3-1.6 16-9.1Z" />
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
    window.scrollTo(0, from + (to - from) * easeInOut(t));
    if (t < 1) scrollFrame = requestAnimationFrame(step);
    else cancelSectionScroll();
  };
  scrollFrame = requestAnimationFrame(step);
}

export function Nav() {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const links = useRef<HTMLElement>(null);
  const sheet = useRef<HTMLDivElement>(null);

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
    const mq = window.matchMedia("(min-width: 768px) and (max-width: 1023px)");
    const onChange = () => {
      if (!mq.matches) close(false);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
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

  // Highlight position is a function of scroll, not a CSS transition chasing a target.
  const placeIndicator = useCallback(() => {
    const nav = links.current;
    if (!nav) return;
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
      for (const el of document.querySelectorAll<HTMLElement>("[data-nav]")) {
        el.dataset.active = "false";
        el.removeAttribute("aria-current");
      }
    };
    if (!points.length) {
      clear();
      return;
    }
    const pad = Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const marker = window.scrollY + pad;
    const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    let index = -1;
    if (atEnd) index = points.length - 1;
    else {
      for (let i = 0; i < points.length; i += 1) {
        if (points[i].top <= marker + 0.5) index = i;
      }
    }
    const brand = root.current?.querySelector<HTMLElement>(".nav-brand");
    if (index < 0) {
      clear();
      if (brand) brand.setAttribute("aria-current", "true");
      return;
    }
    brand?.removeAttribute("aria-current");
    const current = points[index];
    const next = points[index + 1];
    const t = wide && next ? navIndicatorT(marker, current.top, next.top) : 0;
    const left = next ? current.left + (next.left - current.left) * t : current.left;
    const width = next ? current.width + (next.width - current.width) * t : current.width;
    const parked = t === 0;
    if (wide) {
      nav.style.setProperty("--nav-x", `${left}px`);
      nav.style.setProperty("--nav-w", `${width}px`);
      nav.style.setProperty("--nav-opacity", "1");
      nav.dataset.active = "true";
      nav.dataset.ready = "true";
      for (const point of points) {
        const copy = nav.querySelector<HTMLElement>(`[data-copy="${point.id}"]`);
        if (!copy) continue;
        copy.style.left = `${point.left}px`;
        copy.style.width = `${point.width}px`;
      }
    }
    for (const el of document.querySelectorAll<HTMLElement>("[data-nav]")) {
      const here = el.dataset.nav === current.id;
      const invert = el.classList.contains("nav-link") ? parked && here : here;
      el.dataset.active = invert ? "true" : "false";
      if (here) el.setAttribute("aria-current", "true");
      else el.removeAttribute("aria-current");
    }
  }, []);

  useEffect(() => cancelSectionScroll, []);

  useEffect(() => {
    const nav = links.current;
    const host = root.current;
    if (!nav || !host) return;
    const phone = window.matchMedia("(max-width: 767px)");
    let queued = false;
    let compactTimer = 0;
    let lastY = window.scrollY;
    let traveled = 0;
    const onScroll = () => {
      if (phone.matches) {
        const dy = Math.abs(window.scrollY - lastY);
        lastY = window.scrollY;
        if (dy > 1) {
          traveled += dy;
          if (traveled >= 24) host.dataset.compact = "true";
          window.clearTimeout(compactTimer);
          compactTimer = window.setTimeout(() => {
            host.removeAttribute("data-compact");
            traveled = 0;
          }, 440);
        }
      } else {
        lastY = window.scrollY;
      }
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        placeIndicator();
      });
    };
    const onPhone = () => {
      if (!phone.matches) {
        host.removeAttribute("data-compact");
        traveled = 0;
      }
      placeIndicator();
    };
    placeIndicator();
    const ro = new ResizeObserver(placeIndicator);
    ro.observe(nav);
    for (const link of nav.querySelectorAll<HTMLElement>(".nav-link")) {
      const section = link.dataset.nav ? document.getElementById(link.dataset.nav) : null;
      if (section) ro.observe(section);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", placeIndicator);
    window.addEventListener("hashchange", placeIndicator);
    phone.addEventListener("change", onPhone);
    void document.fonts?.ready.then(placeIndicator);
    return () => {
      window.clearTimeout(compactTimer);
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", placeIndicator);
      window.removeEventListener("hashchange", placeIndicator);
      phone.removeEventListener("change", onPhone);
    };
  }, [placeIndicator]);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    if (open) close(false);
    if (window.location.pathname !== "/" && window.location.pathname !== "") return;
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    window.history.pushState(null, "", `#${id}`);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    requestAnimationFrame(() => scrollToSection(target));
  };

  return (
    <header ref={root} className="nav-root" data-menu={open ? "open" : "closed"}>
      <div className="nav-scrim" data-open={open ? "true" : "false"} aria-hidden="true" onClick={() => close(true)} />
      <div className="lift nav-bar" data-sh="4" data-r="pill">
        <span className="lift-s" data-shadow="" aria-hidden="true" />
        <div className="lift-f nav-face">
          <Link className="nav-brand" href="/#hero" aria-label="Priyansu Pattanaik, home" onClick={(e) => handleNavClick(e, "hero")}>
            <PixelLogo className="nav-mark" />
          </Link>
          <span className="nav-sep" aria-hidden="true" />
          <nav ref={links} className="nav-links" aria-label="Sections">
            <span className="nav-indicator" aria-hidden="true">
              <span className="nav-indicator-copy">
                {navItems.map((item) => (
                  <span key={item.id} className="nav-link" data-copy={item.id}>{item.label}</span>
                ))}
              </span>
            </span>
            <div className="nav-group nav-group-a">
              <div className="nav-cluster">
                {navItems.slice(0, 4).map((item) => (
                  <a key={item.id} className="nav-link" href={item.href} data-nav={item.id} onClick={(e) => handleNavClick(e, item.id)}>
                    <NavIcon id={item.id} />
                    <span className="nav-label">{item.label}</span>
                  </a>
                ))}
              </div>
            </div>
            <div className="nav-below">
              <div className="nav-group nav-group-b">
                <div className="nav-cluster">
                  {navItems.slice(4).map((item) => (
                    <a key={item.id} className="nav-link" href={item.href} data-nav={item.id} onClick={(e) => handleNavClick(e, item.id)}>
                      <NavIcon id={item.id} />
                      <span className="nav-label">{item.label}</span>
                    </a>
                  ))}
                </div>
              </div>
              <div className="nav-actions">
                <div className="nav-cluster">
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
                    onClick={() => (open ? close(false) : setOpen(true))}
                  >
                    <span />
                    <span />
                    <span />
                  </button>
                </div>
              </div>
            </div>
          </nav>
        </div>
      </div>
      <div
        ref={sheet}
        id="mobile-nav"
        className="nav-sheet"
        data-open={open ? "true" : "false"}
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
        inert={open ? undefined : true}
      >
        {navItems.map((item, index) => (
          <a key={item.id} className="nav-row" href={item.href} data-nav={item.id} onClick={(e) => handleNavClick(e, item.id)}>
            <span className="nav-row-index" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
            <span className="nav-row-label">{item.label}</span>
            <ArrowIcon />
          </a>
        ))}
        <a className="nav-row nav-row-cta" href={`mailto:${profile.email}`} onClick={() => close(false)}>
          Email me
        </a>
      </div>
    </header>
  );
}
