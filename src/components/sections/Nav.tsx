"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LayoutGroup, motion, scroll, useScroll, useSpring, useTransform } from "motion/react";
import { profile } from "@/content/profile";
import { navItems } from "@/lib/sections";
import { MagicIndicator } from "@/components/motion/MagicIndicator";
import { springs } from "@/components/motion/config";
import { useReduce } from "@/components/motion/gate";
import { PixelLogo3D } from "@/components/ui/PixelLogo3D";

export function Nav() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");
  const menuButton = useRef<HTMLButtonElement>(null);
  const reduce = useReduce();
  const { scrollY } = useScroll();
  const scale = useSpring(useTransform(scrollY, [0, 8], [1, 0.94]), springs.ui);

  useEffect(() => {
    const nodes = navItems
      .map((item) => document.getElementById(item.id))
      .filter((node): node is HTMLElement => Boolean(node));
    return scroll(() => {
      const line = window.innerHeight * 0.35;
      let current = "";
      for (const node of nodes) {
        const heading = node.querySelector("h1, h2");
        const top = (heading ?? node).getBoundingClientRect().top;
        if (top <= line) current = node.id;
      }
      setActive(current);
    });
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
    <motion.header className="nav-root" style={reduce ? undefined : { scale, transformOrigin: "top center" }}>
      <div className="lift nav-pill" data-sh="4" data-r="pill">
        <span className="lift-s" data-shadow="" aria-hidden="true" />
        <div className="lift-f nav-face">
          <Link className="nav-brand" href="/#hero" aria-label="Priyansu Pattanaik, home">
            <PixelLogo3D className="nav-mark" />
          </Link>
          <LayoutGroup>
          <nav className="nav-links" aria-label="Sections">
            {navItems.map((item) => (
              <a key={item.id} className="nav-link" href={item.href} data-active={active === item.id ? "true" : "false"} aria-current={active === item.id ? "true" : undefined}>
                {item.label}
                {active === item.id ? <MagicIndicator /> : null}
              </a>
            ))}
          </nav>
          </LayoutGroup>
          <a className="lift nav-email" data-sh="4" data-r="pill" href={`mailto:${profile.email}`}>
            <span className="lift-s" data-shadow="" aria-hidden="true" />
            <span className="lift-f btn-label tone-cobalt">Email me</span>
          </a>
          <button ref={menuButton} className="nav-menu" type="button" aria-controls="mobile-nav" aria-expanded={open} aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen((value) => !value)}>
            <span />
            <span />
          </button>
        </div>
      </div>
      {open ? (
        <div id="mobile-nav" className="nav-panel" data-open="true" role="dialog" aria-modal="true" aria-label="Mobile navigation">
          <button className="nav-close" type="button" onClick={() => setOpen(false)}>Close</button>
          {navItems.map((item) => (
            <a key={item.id} className="nav-row" href={item.href} onClick={() => setOpen(false)}>{item.label}</a>
          ))}
          <a className="nav-row" href={`mailto:${profile.email}`} onClick={() => setOpen(false)}>Email me</a>
        </div>
      ) : null}
    </motion.header>
  );
}
