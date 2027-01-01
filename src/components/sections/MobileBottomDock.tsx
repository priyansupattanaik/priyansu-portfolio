"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type SVGProps } from "react";
import { motion, useReducedMotion } from "motion/react";
import { profile } from "@/content/profile";
import { PixelLogo } from "@/components/ui/PixelLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { navItems, sectionIdFromPath, type SectionId } from "@/lib/sections";
import { cancelPageScroll, pushSectionUrl, scrollPageTo } from "@/lib/scrollPage";

const sectionHref = (id: string) => (id === "hero" ? "/" : `/${id}`);

type ActiveId = SectionId | "hero";

const QUICK_ITEMS: ReadonlyArray<{ id: SectionId; label: string }> = [
  { id: "work", label: "Work" },
  { id: "experience", label: "Background" },
  { id: "skills", label: "Skills" },
  { id: "connect", label: "Connect" },
];

function DockIcon({ id, active }: { id: SectionId; active: boolean }) {
  const props: SVGProps<SVGSVGElement> = {
    viewBox: "0 0 24 24",
    width: 20,
    height: 20,
    fill: "none",
    stroke: "currentColor",
    strokeWidth: active ? 2 : 1.75,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
    className: "dock-icon",
  };
  switch (id) {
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
    default:
      return null;
  }
}

function MailIcon() {
  return (
    <svg className="mobile-mail-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  );
}

function MoreIcon({ open }: { open: boolean }) {
  return (
    <svg className="dock-icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {open ? (
        <>
          <path d="M6.5 6.5l11 11" />
          <path d="M17.5 6.5l-11 11" />
        </>
      ) : (
        <>
          <circle cx="6" cy="12" r="1.5" fill="currentColor" stroke="none" />
          <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
          <circle cx="18" cy="12" r="1.5" fill="currentColor" stroke="none" />
        </>
      )}
    </svg>
  );
}

export function MobileBottomDock() {
  const pathname = usePathname();
  const reducedMotion = useReducedMotion();
  const [trayOpen, setTrayOpen] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [scrolledId, setScrolledId] = useState<ActiveId>(() => sectionIdFromPath(pathname) ?? "hero");

  const dockRef = useRef<HTMLDivElement>(null);
  const trayRef = useRef<HTMLDivElement>(null);
  const moreBtnRef = useRef<HTMLButtonElement>(null);

  const activeId = scrolledId;

  const closeTray = useCallback((restoreFocus = false) => {
    setTrayOpen(false);
    if (restoreFocus) moreBtnRef.current?.focus();
  }, []);

  useEffect(() => {
    return () => cancelPageScroll();
  }, []);

  useEffect(() => {
    const checkDialogs = () => setDialogOpen(document.querySelector("dialog[open]") !== null);
    checkDialogs();
    const mo = new MutationObserver(checkDialogs);
    mo.observe(document.body, {
      subtree: true,
      attributes: true,
      attributeFilter: ["open"],
      childList: true,
    });
    return () => mo.disconnect();
  }, []);

  useEffect(() => {
    let queued = false;
    const updateActive = () => {
      const points = navItems.flatMap((item) => {
        const el = document.getElementById(item.id);
        if (!el) return [];
        return [{ id: item.id, top: el.getBoundingClientRect().top + window.scrollY }];
      });
      if (!points.length) {
        setScrolledId("hero");
        return;
      }
      const pad = Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      const marker = window.scrollY + pad + Math.min(window.innerHeight * 0.35, 280);
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      if (atEnd) {
        setScrolledId(points[points.length - 1].id);
        return;
      }
      let next: ActiveId = "hero";
      for (let i = 0; i < points.length; i += 1) {
        if (points[i].top <= marker + 0.5) next = points[i].id;
      }
      setScrolledId(next);
    };

    const onScroll = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        updateActive();
      });
    };

    updateActive();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", updateActive);
    window.addEventListener("hashchange", updateActive);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", updateActive);
      window.removeEventListener("hashchange", updateActive);
    };
  }, [pathname]);

  useEffect(() => {
    if (!trayOpen) return;
    const first = trayRef.current?.querySelector<HTMLElement>("a[href], button:not([disabled])");
    requestAnimationFrame(() => first?.focus());
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeTray(true);
        return;
      }
      if (e.key !== "Tab") return;
      const items = [
        ...(trayRef.current?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])") ?? []),
        moreBtnRef.current,
      ].filter((el): el is HTMLElement => !!el);
      if (!items.length) return;
      const index = items.indexOf(document.activeElement as HTMLElement);
      e.preventDefault();
      const next = index === -1 ? 0 : (index + (e.shiftKey ? -1 : 1) + items.length) % items.length;
      items[next].focus();
    };
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (dockRef.current?.contains(target) || trayRef.current?.contains(target)) return;
      closeTray(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [trayOpen, closeTray]);

  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, id: ActiveId) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    closeTray(false);
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    pushSectionUrl(sectionHref(id));
    scrollPageTo(target, "nav");
    setScrolledId(id);
  };

  return (
    <div className="mobile-shell" data-sheet-open={dialogOpen ? "true" : "false"}>
      <header className="mobile-top-bar">
        <div className="mobile-top-left">
          <Link
            className="mobile-top-brand"
            href={sectionHref("hero")}
            prefetch={false}
            aria-label="Priyansu Pattanaik, home"
            aria-current={activeId === "hero" ? "page" : undefined}
            onClick={(e) => handleNav(e, "hero")}
          >
            <PixelLogo className="nav-mark" />
          </Link>
        </div>
        <div className="mobile-top-right">
          <a
            className="mobile-top-email"
            href={`mailto:${profile.email}`}
            aria-label="Email me"
          >
            <MailIcon />
          </a>
        </div>
      </header>

      {trayOpen ? (
        <div
          className="mobile-dock-scrim"
          aria-hidden="true"
          onClick={() => closeTray(false)}
        />
      ) : null}

      <div
        ref={trayRef}
        id="mobile-dock-tray"
        className="mobile-dock-tray"
        data-open={trayOpen ? "true" : "false"}
        role="dialog"
        aria-modal="true"
        aria-label="All sections"
        inert={trayOpen ? undefined : true}
      >
        <div className="mobile-tray-list">
          {navItems.map((item, idx) => {
            const active = activeId === item.id;
            return (
              <Link
                key={item.id}
                href={sectionHref(item.id)}
                prefetch={false}
                className="mobile-tray-row"
                data-active={active ? "true" : "false"}
                aria-current={active ? "page" : undefined}
                onClick={(e) => handleNav(e, item.id)}
              >
                <span className="nav-row-index" aria-hidden="true">
                  {String(idx + 2).padStart(2, "0")}
                </span>
                <span className="nav-row-label">{item.label}</span>
              </Link>
            );
          })}
        </div>
        <div className="mobile-tray-theme">
          <span className="mobile-tray-theme-label">Theme</span>
          <ThemeToggle className="mobile-theme-toggle" />
        </div>
        <div className="mobile-tray-actions">
          <a
            className="mobile-tray-btn mobile-tray-btn-primary"
            href={`mailto:${profile.email}`}
            onClick={() => {
              closeTray(false);
            }}
          >
            Email me
          </a>
          <a
            className="mobile-tray-btn"
            href="/Priyansu_Pattanaik_CV.pdf"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              closeTray(false);
            }}
          >
            Resume PDF
          </a>
        </div>
      </div>

      <div ref={dockRef} className="mobile-dock-bar">
        <nav className="mobile-dock" aria-label="Quick sections">
          {QUICK_ITEMS.map((item) => {
            const active = activeId === item.id;
            return (
              <Link
                key={item.id}
                href={sectionHref(item.id)}
                prefetch={false}
                className="mobile-dock-btn"
                data-active={active ? "true" : "false"}
                aria-label={item.label}
                aria-current={active ? "page" : undefined}
                onClick={(e) => handleNav(e, item.id)}
              >
                {active && !trayOpen ? (
                  <motion.span
                    layoutId="apple-dock-pill"
                    className="mobile-dock-active-pill"
                    aria-hidden="true"
                    transition={
                      reducedMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 420, damping: 32, mass: 0.85 }
                    }
                  />
                ) : null}
                <DockIcon id={item.id} active={active} />
                <span className="mobile-dock-label">{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <button
          ref={moreBtnRef}
          type="button"
          className="mobile-dock-more"
          data-open={trayOpen ? "true" : "false"}
          aria-expanded={trayOpen}
          aria-controls="mobile-dock-tray"
          aria-label={trayOpen ? "Close all sections menu" : "Open all sections menu"}
          onClick={() => {
            setTrayOpen((prev) => !prev);
          }}
        >
          <MoreIcon open={trayOpen} />
        </button>
      </div>
    </div>
  );
}
