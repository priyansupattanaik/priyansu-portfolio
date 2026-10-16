"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ThemeToggle } from "./theme-toggle";
import { ArrowLink } from "@/components/ui/arrow-link";
import { useLenisContext } from "./lenis-provider";
import { MANIFEST } from "@/data/content";
import { EASE_ENTRANCE, SPRING_SOFT } from "@/components/motion/ease";
import { Command, Menu, X } from "lucide-react";

const NAV_LINKS = [
  { label: "Work", anchor: "#work" },
  { label: "Experience", anchor: "#experience" },
  { label: "Open Source", anchor: "#github" },
  { label: "Toolbox", anchor: "#stack" },
  { label: "Contact", anchor: "#contact" },
];

export function Navbar() {
  const { scrollTo } = useLenisContext();
  const [scrolled, setScrolled] = useState(false);
  const [activeTab, setActiveTab] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const scrollY = window.scrollY;
      setScrolled(scrollY > 24);

      if (scrollY < 200) {
        setActiveTab("");
        return;
      }

      // Simple intersection tracker
      const sections = NAV_LINKS.map((link) => link.anchor.slice(1));
      let current = "";
      for (let i = sections.length - 1; i >= 0; i--) {
        const el = document.getElementById(sections[i]);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 160) {
            current = `#${sections[i]}`;
            break;
          }
        }
      }
      setActiveTab(current);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close mobile menu on Esc
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen]);

  const handleNavClick = (anchor: string) => {
    setActiveTab(anchor);
    setMobileMenuOpen(false);
    scrollTo(anchor, -80);
  };

  const openPalette = () => {
    window.dispatchEvent(new CustomEvent("open-command-palette"));
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-[80] h-16 transition-all duration-250 ${
          scrolled
            ? "border-b border-[var(--hairline)] bg-[color-mix(in_srgb,var(--bg)_70%,transparent)] backdrop-blur-xl"
            : "bg-transparent"
        }`}
      >
        <div className="mx-auto flex h-full max-w-[72rem] items-center justify-between px-5 md:px-8">
          {/* Left: Mono Wordmark */}
          <button
            type="button"
            onClick={() => scrollTo(0)}
            aria-label="Scroll to top"
            className="group flex items-center gap-1.5 font-mono text-[14px] font-semibold text-[var(--text)] transition-opacity hover:opacity-80"
          >
            <span className="text-[var(--accent)]">{MANIFEST.profile.initials}</span>
            <span className="text-[var(--text-faint)]">.dev</span>
          </button>

          {/* Desktop Center: Anchors */}
          <nav className="hidden md:flex items-center gap-1 relative" aria-label="Main Navigation">
            {NAV_LINKS.map((link) => {
              const isActive = activeTab === link.anchor;
              return (
                <button
                  key={link.anchor}
                  type="button"
                  onClick={() => handleNavClick(link.anchor)}
                  className={`relative px-3 py-1.5 font-sans text-[14px] transition-colors duration-200 cursor-pointer ${
                    isActive ? "text-[var(--text)]" : "text-[var(--text-muted)] hover:text-[var(--text)]"
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <motion.div
                      layoutId="nav-pill"
                      transition={SPRING_SOFT}
                      className="absolute bottom-0 left-3 right-3 h-[2px] bg-[var(--accent)]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Desktop Right: Controls */}
          <div className="hidden md:flex items-center gap-3">
            <ThemeToggle />
            <div className="h-4 w-[1px] bg-[var(--hairline)]" />
            <button
              type="button"
              onClick={openPalette}
              aria-label="Open command palette"
              className="inline-flex h-9 items-center gap-2 rounded-[var(--radius-md)] border border-[var(--hairline)] bg-[var(--surface)] px-2.5 font-mono text-[12px] text-[var(--text-muted)] transition-colors hover:border-[var(--hairline-strong)] hover:text-[var(--text)] cursor-pointer"
            >
              <Command className="h-3.5 w-3.5" />
              <span className="text-[11px]">⌘K</span>
            </button>
            <div className="h-4 w-[1px] bg-[var(--hairline)]" />
            <ArrowLink href={MANIFEST.profile.resumeUrl} external>
              Résumé
            </ArrowLink>
          </div>

          {/* Mobile Right Controls: Theme + Menu Toggle */}
          <div className="flex md:hidden items-center gap-2">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle mobile menu"
              className="flex h-11 w-11 items-center justify-center rounded-[var(--radius-md)] border border-[var(--hairline)] text-[var(--text)]"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Full-screen Mobile Menu Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[79] flex flex-col justify-between bg-[var(--bg)]/98 backdrop-blur-2xl px-6 pt-24 pb-12 md:hidden"
          >
            <div className="flex flex-col gap-6">
              {NAV_LINKS.map((link, i) => (
                <motion.button
                  key={link.anchor}
                  type="button"
                  onClick={() => handleNavClick(link.anchor)}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.5,
                    ease: EASE_ENTRANCE,
                    delay: i * 0.06,
                  }}
                  className="text-left font-mono text-3xl font-medium text-[var(--text)] transition-colors hover:text-[var(--accent)]"
                >
                  {link.label}
                </motion.button>
              ))}

              <div className="mt-4 pt-6 border-t border-[var(--hairline)]">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openPalette();
                  }}
                  className="flex items-center gap-2 font-mono text-[14px] text-[var(--text-muted)]"
                >
                  <Command className="h-4 w-4" />
                  <span>Open Command Palette (⌘K)</span>
                </button>
              </div>
            </div>

            {/* Socials at bottom of mobile menu */}
            <div className="flex items-center gap-6 pt-6 border-t border-[var(--hairline)]">
              {MANIFEST.socials.map((social) => (
                <a
                  key={social.label}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-[13px] text-[var(--text-muted)] hover:text-[var(--accent)]"
                >
                  {social.label}
                </a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
