"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { usePortfolioMode, type PortfolioMode } from "@/components/mode/PortfolioModeProvider";
import { triggerHaptic } from "@/lib/haptics";
import { cancelPageScroll, installSectionHistory, pushSectionUrl, scrollPageTo } from "@/lib/scrollPage";

const PRIMARY_NAV = [
  { id: "work", label: "Work" },
  { id: "experience", label: "Experience" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
] as const;

const sectionHref = (id: string) => (id === "hero" ? "/" : `/${id}`);

export function Nav() {
  const pathname = usePathname();
  const { mode, setMode } = usePortfolioMode();
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const close = useCallback((restoreFocus: boolean) => {
    setOpen(false);
    if (restoreFocus) menuButton.current?.focus();
  }, []);

  useEffect(() => {
    installSectionHistory();
    return cancelPageScroll;
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const onChange = () => {
      if (mq.matches) close(false);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [close]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close(true);
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(target) &&
        menuButton.current &&
        !menuButton.current.contains(target)
      ) {
        close(false);
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open, close]);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    triggerHaptic(8);
    if (open) close(false);
    if (mode === "designer" && id !== "contact" && id !== "hero") {
      setMode("engineer");
    }
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    pushSectionUrl(sectionHref(id));
    scrollPageTo(target, "nav");
  };

  const handleModeSwitch = (next: PortfolioMode) => {
    if (next === mode) return;
    triggerHaptic(10);
    setMode(next);
  };

  const visibleNav = mode === "designer"
    ? PRIMARY_NAV.filter((item) => item.id === "contact")
    : PRIMARY_NAV;

  return (
    <header className="glass-nav-root" data-menu={open ? "open" : "closed"}>
      <div className="glass-nav-bar">
        <Link
          className="glass-nav-brand"
          href="/"
          prefetch={false}
          aria-label="Priyansu Pattanaik, home"
          aria-current={pathname === "/" ? "true" : undefined}
          onClick={(e) => handleNavClick(e, "hero")}
        >
          <span className="glass-brand-word">Priyansu</span>
          <span className="glass-brand-dot" aria-hidden="true" />
        </Link>

        <div className="mode-pill" role="group" aria-label="Portfolio mode">
          <span
            className="mode-thumb"
            data-mode={mode}
            aria-hidden="true"
          />
          <button
            type="button"
            className="mode-btn"
            aria-pressed={mode === "engineer"}
            data-active={mode === "engineer" ? "true" : "false"}
            onClick={() => handleModeSwitch("engineer")}
          >
            Engineer
          </button>
          <button
            type="button"
            className="mode-btn"
            aria-pressed={mode === "designer"}
            data-active={mode === "designer" ? "true" : "false"}
            onClick={() => handleModeSwitch("designer")}
          >
            Designer
          </button>
        </div>

        <div className="glass-nav-right">
          <nav className="glass-nav-links" aria-label="Sections">
            {visibleNav.map((item) => (
              <Link
                key={item.id}
                className="glass-nav-link"
                href={sectionHref(item.id)}
                prefetch={false}
                onClick={(e) => handleNavClick(e, item.id)}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <span className="nav-available" title="Open to AI/ML engineer roles">
            <span className="nav-available-dot" aria-hidden="true" />
            <span className="nav-available-text">Available</span>
          </span>

          <button
            ref={menuButton}
            type="button"
            className="glass-menu-btn"
            aria-controls="mobile-dropdown"
            aria-expanded={open}
            aria-label={open ? "Close navigation menu" : "Open navigation menu"}
            onClick={() => {
              triggerHaptic(8);
              setOpen((prev) => !prev);
            }}
          >
            <span className="glass-menu-line" />
            <span className="glass-menu-line" />
          </button>
        </div>
      </div>

      {open ? (
        <div
          ref={dropdownRef}
          id="mobile-dropdown"
          className="glass-mobile-dropdown"
          role="dialog"
          aria-label="Navigation menu"
        >
          <nav className="glass-mobile-links" aria-label="Mobile sections">
            {visibleNav.map((item, idx) => (
              <Link
                key={item.id}
                className="glass-mobile-link"
                href={sectionHref(item.id)}
                prefetch={false}
                onClick={(e) => handleNavClick(e, item.id)}
              >
                <span className="glass-mobile-idx">{String(idx + 1).padStart(2, "0")}</span>
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>
          <div className="glass-mobile-status">
            <span className="nav-available-dot" aria-hidden="true" />
            <span>Available for AI/ML &amp; Product roles</span>
          </div>
        </div>
      ) : null}
    </header>
  );
}
