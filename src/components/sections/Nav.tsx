"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useCallback } from "react";
import { profile } from "@/content/profile";
import { navItems } from "@/lib/sections";
import { PixelLogo } from "@/components/ui/PixelLogo";

export function Nav() {
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const links = useRef<HTMLElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    document.documentElement.classList.toggle("menu-open", open);
    document.body.classList.toggle("menu-open", open);
    if (open) {
      setTimeout(() => {
        closeButton.current?.focus();
      }, 50);
    }
  }, [open]);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 768) {
        setOpen(false);
        document.documentElement.classList.remove("menu-open");
        document.body.classList.remove("menu-open");
      }
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const placeIndicator = useCallback(() => {
    const nav = links.current;
    if (!nav) return;
    const link = nav.querySelector<HTMLElement>('.nav-link[data-active="true"]');
    if (!link) {
      nav.style.setProperty("--nav-w", "0");
      nav.style.setProperty("--nav-opacity", "0");
      nav.removeAttribute("data-active");
      return;
    }
    const nb = nav.getBoundingClientRect();
    const lb = link.getBoundingClientRect();
    nav.style.setProperty("--nav-x", `${lb.left - nb.left}px`);
    nav.style.setProperty("--nav-w", `${lb.width}`);
    nav.style.setProperty("--nav-opacity", "1");
    nav.setAttribute("data-active", "true");
  }, []);

  useEffect(() => {
    const nav = links.current;
    if (!nav) return;
    placeIndicator();
    const observer = new MutationObserver(placeIndicator);
    nav.querySelectorAll(".nav-link").forEach((link) =>
      observer.observe(link, { attributes: true, attributeFilter: ["data-active"] })
    );
    window.addEventListener("resize", placeIndicator);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", placeIndicator);
    };
  }, [placeIndicator]);

  useEffect(() => {
    if (!open) return;
    const onMenuKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        document.documentElement.classList.remove("menu-open");
        document.body.classList.remove("menu-open");
        menuButton.current?.focus();
        return;
      }
      if (event.key !== "Tab") return;
      const panel = document.getElementById("mobile-nav");
      const focusable = panel?.querySelectorAll<HTMLElement>('button:not([disabled]), a[href]');
      if (!panel || !focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!panel.contains(document.activeElement) || (event.shiftKey && document.activeElement === first)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onMenuKeyDown);
    return () => window.removeEventListener("keydown", onMenuKeyDown);
  }, [open]);

  const closeMenu = () => {
    setOpen(false);
    document.documentElement.classList.remove("menu-open");
    document.body.classList.remove("menu-open");
    menuButton.current?.focus();
  };

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    setOpen(false);
    document.documentElement.classList.remove("menu-open");
    document.body.classList.remove("menu-open");
    if (typeof window !== "undefined" && (window.location.pathname === "/" || window.location.pathname === "")) {
      const target = document.getElementById(id);
      if (target) {
        e.preventDefault();
        window.history.pushState(null, "", `#${id}`);
        window.dispatchEvent(new HashChangeEvent("hashchange"));
        requestAnimationFrame(() => {
          target.scrollIntoView({ behavior: "instant" });
        });
      }
    }
  };

  return (
    <header className="nav-root">
      <div className="lift nav-pill" data-sh="4" data-r="pill">
        <span className="lift-s" data-shadow="" aria-hidden="true" />
        <div className="lift-f nav-face">
          <Link
            className="nav-brand"
            href="/#hero"
            aria-label="Priyansu Pattanaik, home"
            onClick={(e) => handleNavClick(e, "hero")}
          >
            <PixelLogo className="nav-mark" />
          </Link>
          <nav ref={links} className="nav-links" aria-label="Sections">
            <span className="nav-indicator" aria-hidden="true" />
            {navItems.map((item) => (
              <a
                key={item.id}
                className="nav-link"
                href={item.href}
                data-nav={item.id}
                onClick={(e) => handleNavClick(e, item.id)}
              >
                {item.label}
              </a>
            ))}
          </nav>
          <a className="lift nav-email" data-sh="4" data-r="pill" href={`mailto:${profile.email}`}>
            <span className="lift-s" data-shadow="" aria-hidden="true" />
            <span className="lift-f btn-label tone-cobalt">Email me</span>
          </a>
          <button
            ref={menuButton}
            className="nav-menu"
            type="button"
            aria-controls="mobile-nav"
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((value) => !value)}
          >
            <span />
            <span />
          </button>
        </div>
      </div>
      <div
        id="mobile-nav"
        className="nav-panel"
        data-open={open ? "true" : "false"}
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
        inert={open ? undefined : true}
      >
        <button ref={closeButton} className="nav-close" type="button" onClick={closeMenu}>
          Close
        </button>
        {navItems.map((item) => (
          <a
            key={item.id}
            className="nav-row"
            href={item.href}
            data-nav={item.id}
            onClick={(e) => handleNavClick(e, item.id)}
          >
            <span>{item.label}</span>
            <span className="nav-row-marker" aria-hidden="true" />
          </a>
        ))}
        <a className="nav-row" href={`mailto:${profile.email}`} onClick={() => setOpen(false)}>
          Email me
        </a>
      </div>
    </header>
  );
}
