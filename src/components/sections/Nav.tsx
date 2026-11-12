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
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = () => {
      if (mq.matches) close(false);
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
    const tabs = [...nav.querySelectorAll<HTMLElement>(".nav-link")];
    const points = tabs.flatMap((link) => {
      const id = link.dataset.nav;
      const section = id ? document.getElementById(id) : null;
      if (!id || !section) return [];
      return [{
        id,
        link,
        top: section.getBoundingClientRect().top + window.scrollY,
        left: link.offsetLeft,
        width: link.offsetWidth,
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
    if (index < 0) {
      clear();
      return;
    }
    const current = points[index];
    const next = points[index + 1];
    const wide = nav.offsetParent !== null;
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

  useEffect(() => {
    const nav = links.current;
    if (!nav) return;
    let queued = false;
    const onScroll = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        placeIndicator();
      });
    };
    placeIndicator();
    const ro = new ResizeObserver(placeIndicator);
    ro.observe(nav);
    for (const link of nav.querySelectorAll<HTMLElement>(".nav-link")) {
      const section = link.dataset.nav ? document.getElementById(link.dataset.nav) : null;
      if (section) ro.observe(section);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("hashchange", placeIndicator);
    void document.fonts?.ready.then(placeIndicator);
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("hashchange", placeIndicator);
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
    requestAnimationFrame(() => target.scrollIntoView({ behavior: "instant" }));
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
            {navItems.map((item) => (
              <a key={item.id} className="nav-link" href={item.href} data-nav={item.id} onClick={(e) => handleNavClick(e, item.id)}>
                {item.label}
              </a>
            ))}
          </nav>
          <div className="nav-actions">
            <ThemeToggle />
            <Button href={`mailto:${profile.email}`} tone="cobalt" className="nav-email">Email me</Button>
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
