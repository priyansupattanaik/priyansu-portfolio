"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { profile } from "@/content/profile";
import { navItems, type SectionId } from "@/lib/sections";
import { cancelPageScroll, installSectionHistory, pushSectionUrl, scrollPageTo } from "@/lib/scrollPage";
import { PixelLogo } from "@/components/ui/PixelLogo";
import { triggerHaptic } from "@/lib/haptics";

type ActiveId = SectionId | "hero";

const READOUT: Record<ActiveId, { code: string; label: string }> = {
  hero: { code: "01", label: "HOME" },
  work: { code: "02", label: "WORK" },
  experience: { code: "03", label: "EXPERIENCE" },
  education: { code: "04", label: "EDUCATION" },
  certifications: { code: "05", label: "CERTS" },
  skills: { code: "06", label: "SKILLS" },
  connect: { code: "07", label: "CONNECT" },
  contact: { code: "08", label: "CONTACT" },
};

const COMPACT_LABELS: Partial<Record<SectionId, string>> = {
  certifications: "Certs",
};

function ArrowIcon() {
  return (
    <svg className="nav-row-arrow" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d="M5 3l5 5-5 5" />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg className="nav-sections-chevron" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 6l4 4 4-4" />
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

const sectionHref = (id: string) => (id === "hero" ? "/" : `/${id}`);
const MotionLink = motion.create(Link);
const TAP_SPRING = { type: "spring", stiffness: 420, damping: 34 } as const;
const MOBILE_RAIL_MQ = "(max-width: 767px), (max-width: 960px) and (max-height: 500px)";
const MobileBottomDock = dynamic(
  () => import("./MobileBottomDock").then((mod) => mod.MobileBottomDock),
  { ssr: false },
);

export function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [mobileDock, setMobileDock] = useState(false);
  const [activeId, setActiveId] = useState<ActiveId>(() => (pathname.startsWith("/work/") ? "work" : "hero"));
  const [lanyardX, setLanyardX] = useState<number | null>(null);
  const [heroAtTop, setHeroAtTop] = useState(true);
  const root = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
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

  useEffect(() => {
    lockScroll(open);
    if (open) {
      const first = sheet.current?.querySelector<HTMLElement>("a[href]");
      requestAnimationFrame(() => first?.focus());
    }
  }, [open]);

  // Leaving the tablet collapsed layout closes the sections dropdown.
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1023px)");
    const onChange = () => {
      if (!mq.matches) close(false);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [close]);

  useEffect(() => {
    installSectionHistory();
  }, []);

  useEffect(() => {
    const mq = window.matchMedia(MOBILE_RAIL_MQ);
    const update = () => {
      setMobileDock(mq.matches);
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

  // Align the desktop hardware lanyard clip bracket with .badge-drop center X.
  useEffect(() => {
    const syncClip = () => {
      if (window.innerWidth < 1024) {
        setLanyardX(null);
        return;
      }
      const drop = document.querySelector<HTMLElement>(".badge-drop");
      const bar = barRef.current;
      if (!drop || !bar) {
        setLanyardX(null);
        return;
      }
      const dropRect = drop.getBoundingClientRect();
      const barRect = bar.getBoundingClientRect();
      setLanyardX(Math.round(dropRect.left + dropRect.width / 2 - barRect.left));
    };
    let atTop = window.scrollY < 24;
    let scrollFrame = 0;
    const onScroll = () => {
      if (scrollFrame) return;
      scrollFrame = window.requestAnimationFrame(() => {
        scrollFrame = 0;
        const next = window.scrollY < 24;
        if (next === atTop) return;
        atTop = next;
        setHeroAtTop(next);
      });
    };
    syncClip();
    scrollFrame = window.requestAnimationFrame(() => {
      scrollFrame = 0;
      setHeroAtTop(atTop);
    });
    const ro = new ResizeObserver(syncClip);
    if (barRef.current) ro.observe(barRef.current);
    const drop = document.querySelector<HTMLElement>(".badge-drop");
    if (drop) ro.observe(drop);
    window.addEventListener("resize", syncClip);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      ro.disconnect();
      if (scrollFrame) window.cancelAnimationFrame(scrollFrame);
      window.removeEventListener("resize", syncClip);
      window.removeEventListener("scroll", onScroll);
    };
  }, [pathname]);

  // Highlight active section cleanly based on scroll position (or route on subpages).
  const placeIndicator = useCallback(() => {
    const nav = links.current;
    const host = root.current;
    if (!nav || !host) return;

    const wide = window.matchMedia("(min-width: 1024px)").matches && nav.offsetParent !== null;
    const tabs = [...nav.querySelectorAll<HTMLElement>(".nav-link")];
    const points = tabs.flatMap((link) => {
      const id = link.dataset.nav as SectionId | undefined;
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
      nav.style.setProperty("--nav-x", "0px");
      nav.style.setProperty("--nav-w", "0px");
      nav.removeAttribute("data-active");
      for (const el of host.querySelectorAll<HTMLElement>("[data-nav]")) {
        el.dataset.active = "false";
        el.removeAttribute("aria-current");
      }
    };

    const moveIndicator = (left: number, width: number) => {
      nav.style.setProperty("--nav-x", `${left}px`);
      nav.style.setProperty("--nav-w", `${width}px`);
      nav.style.setProperty("--nav-opacity", "1");
      nav.dataset.active = "true";
    };

    const brand = host.querySelector<HTMLElement>(".nav-brand");

    // Subpages like `/work/[slug]` do not have home sections in the DOM.
    if (!points.length) {
      const subActive: ActiveId | null = pathname.startsWith("/work/") ? "work" : null;
      setActiveId(subActive ?? "hero");
      if (!subActive) {
        clear();
        brand?.removeAttribute("aria-current");
        return;
      }
      brand?.removeAttribute("aria-current");
      const activeTab = tabs.find((t) => t.dataset.nav === subActive);
      if (wide && activeTab) {
        moveIndicator(activeTab.offsetLeft, activeTab.offsetWidth);
      } else {
        nav.style.setProperty("--nav-opacity", "0");
      }
      for (const el of host.querySelectorAll<HTMLElement>("[data-nav]")) {
        const here = el.dataset.nav === subActive;
        el.dataset.active = here ? "true" : "false";
        if (here) el.setAttribute("aria-current", "true");
        else el.removeAttribute("aria-current");
      }
      return;
    }

    const pad = Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const marker = window.scrollY + pad + Math.min(window.innerHeight * 0.35, 280);
    const nearBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 48;
    const contactBox = document.getElementById("contact")?.getBoundingClientRect();
    const contactClear = Boolean(
      contactBox && contactBox.top < window.innerHeight * 0.5 && contactBox.bottom > 80,
    );
    let index = -1;
    if (nearBottom) {
      index = points.length - 1;
    } else {
      for (let i = 0; i < points.length; i += 1) {
        if (points[i].top <= marker + 0.5) index = i;
      }
    }
    if (contactClear) {
      const contactIndex = points.findIndex((point) => point.id === "contact");
      if (contactIndex >= 0) index = contactIndex;
    }

    if (index < 0) {
      setActiveId("hero");
      clear();
      brand?.setAttribute("aria-current", "true");
      return;
    }

    brand?.removeAttribute("aria-current");
    const current = points[index];
    setActiveId(current.id);
    if (wide) {
      moveIndicator(current.left, current.width);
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

  useEffect(() => cancelPageScroll, []);

  useEffect(() => {
    const nav = links.current;
    const host = root.current;
    if (!nav || !host) return;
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
    pushSectionUrl(sectionHref(id));
    scrollPageTo(target, "nav");
    placeIndicator();
  };

  const readout = READOUT[activeId];

  return (
    <>
      {mobileDock ? <MobileBottomDock /> : null}
      <header ref={root} className="nav-root" data-menu={open ? "open" : "closed"}>
        <div className="nav-scrim" data-open={open ? "true" : "false"} aria-hidden="true" onClick={() => close(true)} />
        <div ref={barRef} className="nav-bar">
          <div className="nav-island nav-island-brand">
            <Link
              className="nav-brand"
              href={sectionHref("hero")}
              prefetch={false}
              aria-label="Priyansu Pattanaik, home"
              aria-current={pathname === "/" && activeId === "hero" ? "true" : undefined}
              onClick={(e) => handleNavClick(e, "hero")}
            >
              <PixelLogo className="nav-mark" />
            </Link>
            <span className="nav-sep" aria-hidden="true" />
            <div className="nav-live-index" aria-live="polite">
              <span className="nav-live-dot" aria-hidden="true" />
              <span key={activeId} className="nav-live-text">
                {readout.code} / {readout.label}
              </span>
            </div>
          </div>

          {lanyardX !== null && activeId === "hero" ? (
            <div
              className="nav-lanyard-clip"
              data-lanyard-hook=""
              data-visible={heroAtTop ? "true" : "false"}
              aria-hidden="true"
              style={{ left: `${lanyardX}px` }}
            >
              <span className="nav-lanyard-pin" />
            </div>
          ) : null}

          <div className="nav-island nav-island-dock">
            <nav ref={links} className="nav-links" aria-label="Sections">
              <span className="nav-indicator" aria-hidden="true" />
              {navItems.map((item) => (
                <MotionLink
                  key={item.id}
                  className="nav-link"
                  href={sectionHref(item.id)}
                  prefetch={false}
                  data-nav={item.id}
                  whileTap={{ scale: 0.98 }}
                  transition={TAP_SPRING}
                  onClick={(e) => handleNavClick(e, item.id)}
                >
                  {COMPACT_LABELS[item.id] ?? item.label}
                </MotionLink>
              ))}
            </nav>

            <button
              ref={menuButton}
              className="nav-sections-btn"
              type="button"
              aria-controls="tablet-nav-sheet"
              aria-expanded={open}
              aria-label={open ? "Close sections menu" : "Open sections menu"}
              onClick={() => {
                triggerHaptic(8);
                if (open) close(false);
                else setOpen(true);
              }}
            >
              <span>Sections</span>
              <ChevronIcon />
            </button>

            <span className="nav-sep nav-sep-dock" aria-hidden="true" />
            <a
              className="nav-email-cta"
              href={`mailto:${profile.email}`}
              onClick={() => triggerHaptic(8)}
            >
              <MailIcon />
              <span>Email me</span>
            </a>
          </div>
        </div>

        <div
          ref={sheet}
          id="tablet-nav-sheet"
          className="nav-sheet"
          data-open={open ? "true" : "false"}
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
          inert={open ? undefined : true}
        >
          {navItems.map((item, index) => (
            <MotionLink
              key={item.id}
              className="nav-row"
              href={sectionHref(item.id)}
              prefetch={false}
              data-nav={item.id}
              whileTap={{ scale: 0.98 }}
              transition={TAP_SPRING}
              onClick={(e) => handleNavClick(e, item.id)}
            >
              <span className="nav-row-index" aria-hidden="true">{String(index + 2).padStart(2, "0")}</span>
              <span className="nav-row-label">{item.label}</span>
              <ArrowIcon />
            </MotionLink>
          ))}
          <a className="nav-row nav-row-cta" href={`mailto:${profile.email}`} onClick={() => close(false)}>
            Email me
          </a>
        </div>
      </header>
    </>
  );
}
