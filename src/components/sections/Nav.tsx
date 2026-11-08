"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { profile } from "@/content/profile";
import { navItems } from "@/lib/sections";
import { PixelLogo3D } from "@/components/ui/PixelLogo3D";

export function Nav() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");
  const [hidden, setHidden] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const nodes = navItems
      .map((item) => document.getElementById(item.id))
      .filter((node): node is HTMLElement => Boolean(node));
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) setActive(visible.target.id);
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: [0.1, 0.25] },
    );
    nodes.forEach((node) => io.observe(node));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    let previous = window.scrollY;
    const update = () => {
      const current = window.scrollY;
      setHidden(current > 120 && current > previous);
      previous = current;
    };
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  useEffect(() => {
    document.body.classList.toggle("menu-open", open);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onMenuKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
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

  return (
    <header className="nav-root" data-hidden={hidden && !open}>
      <div className="lift nav-pill" data-sh="4" data-r="pill">
        <span className="lift-s" aria-hidden="true" />
        <div className="lift-f nav-face">
          <Link className="nav-brand" href="/#hero" aria-label="Priyansu Pattanaik, home">
            <PixelLogo3D className="nav-mark" />
          </Link>
          <nav className="nav-links" aria-label="Sections">
            {navItems.map((item) => (
              <a key={item.id} className="nav-link" href={item.href} data-active={active === item.id ? "true" : "false"} aria-current={active === item.id ? "true" : undefined}>
                {item.label}
              </a>
            ))}
          </nav>
          <a className="lift nav-email" data-sh="4" data-r="pill" href={`mailto:${profile.email}`}>
            <span className="lift-s" aria-hidden="true" />
            <span className="lift-f btn-label tone-cobalt">Email me</span>
          </a>
          <button ref={menuButton} className="nav-menu" type="button" aria-controls="mobile-nav" aria-expanded={open} aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen((value) => !value)}>
            <span />
            <span />
          </button>
        </div>
      </div>
      {open ? (
        <div id="mobile-nav" className="nav-panel" role="dialog" aria-modal="true" aria-label="Mobile navigation">
          <button className="nav-close" type="button" onClick={() => setOpen(false)}>Close</button>
          {navItems.map((item) => (
            <a key={item.id} className="nav-row" href={item.href} onClick={() => setOpen(false)}>{item.label}</a>
          ))}
          <a className="nav-row" href={`mailto:${profile.email}`} onClick={() => setOpen(false)}>Email me</a>
        </div>
      ) : null}
    </header>
  );
}
