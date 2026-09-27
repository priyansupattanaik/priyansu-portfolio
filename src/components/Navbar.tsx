import { useEffect, useState, memo, useCallback } from "react";
import { motion, AnimatePresence, useScroll, useSpring } from "framer-motion";
import { Menu, X, ArrowUpRight } from "lucide-react";
import data from "../data/data.tsx";
import ThemeToggle from "./ThemeToggle";
import { useScrollTo } from "../hooks/useScrollTo";
import { throttle } from "../utils/debounce";

const NAV_LINKS = data.sections.slice(1); // skip "home"

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState("home");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const scrollTo = useScrollTo();

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 170, damping: 26, mass: 0.9, restDelta: 0.001 });

  useEffect(() => {
    const onScroll = throttle(() => {
      // Morphs into pill as soon as user scrolls down (> 30px)
      setScrolled(window.scrollY > 30);

      const isAtBottom =
        window.scrollY > 100 &&
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 60;
      if (isAtBottom) {
        setActiveId("contact");
      }
    }, 50);

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const ids = data.sections.map((s) => s.id);
    const observer = new IntersectionObserver(
      (entries) => {
        const isAtBottom =
          window.scrollY > 100 &&
          window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 60;
        if (isAtBottom) {
          setActiveId("contact");
          return;
        }
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveId(entry.target.id);
        }
      },
      { rootMargin: "-30% 0px -40% 0px", threshold: 0 }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  // Close mobile menu on resize to desktop
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Handle Escape key to close mobile menu
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  const handleNavClick = useCallback((e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    scrollTo(id);
    setActiveId(id);
    setMobileMenuOpen(false);
  }, [scrollTo]);

  return (
    <>
      {/* Scroll progress bar */}
      <motion.div
        style={{ scaleX }}
        className="z-progress fixed top-0 inset-x-0 h-[2px] bg-gradient-to-r from-primary/0 via-primary to-primary/0 origin-left pointer-events-none"
      />

      {/* Main Navbar Header: Morphing into centered floating pill on scroll */}
      <header
        className={`z-nav fixed inset-x-0 top-0 flex items-center justify-center navbar pointer-events-none transition-all duration-500 ${
          scrolled ? "h-auto bg-transparent border-transparent pt-3 sm:pt-4" : "h-12"
        }`}
      >
        <motion.div
          layout
          transition={{
            type: "spring",
            stiffness: 300,
            damping: 28,
            mass: 0.8,
          }}
          className={`pointer-events-auto flex items-center justify-between ${
            scrolled
              ? "w-[94%] max-w-4xl mx-auto px-4 sm:px-5 py-2 rounded-full backdrop-blur-md bg-background/85 border border-border/70 shadow-xl shadow-black/20"
              : "w-full max-w-7xl mx-auto px-5 sm:px-8 h-full bg-transparent border-transparent"
          }`}
        >
          {/* Logo text */}
          <a
            href="#home"
            onClick={(e) => handleNavClick(e, "home")}
            className="font-display text-sm font-bold tracking-tight text-foreground hover:text-primary transition-colors duration-200"
            aria-label="Priyansu Pattanaik - Home"
          >
            {data.personalInfo.name.split(" ")[0]}
            <span className="text-primary">.</span>
          </a>

          {/* Desktop nav links — centered with gold sliding pill */}
          <nav
            aria-label="Desktop navigation"
            className="hidden lg:flex items-center gap-1 relative"
          >
            {NAV_LINKS.map((section) => {
              const isActive = activeId === section.id;
              return (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  onClick={(e) => handleNavClick(e, section.id)}
                  aria-current={isActive ? "true" : undefined}
                  className={`relative px-3 py-1.5 text-[11px] font-mono uppercase tracking-[0.12em] rounded-full transition-colors duration-200 z-10 ${
                    isActive
                      ? "text-primary font-semibold"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {/* Sliding gold pill indicator */}
                  {isActive && (
                    <motion.span
                      layoutId="activeNavPill"
                      className="absolute inset-0 rounded-full bg-primary/15 border border-primary/30 shadow-[0_0_12px_hsl(var(--primary)/0.25)] -z-10"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                  {section.title}
                </a>
              );
            })}
          </nav>

          {/* Right controls: Theme toggle & Mobile menu trigger */}
          <div className="flex items-center gap-2">
            <ThemeToggle />

            {/* Mobile menu button cleanly integrated within the pill */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden flex items-center justify-center w-8 h-8 rounded-full border border-border bg-card/70 hover:border-primary/40 text-muted-foreground hover:text-primary transition-all duration-200"
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X size={15} /> : <Menu size={15} />}
            </button>
          </div>
        </motion.div>
      </header>

      {/* Mobile Menu Dropdown Modal from Pill */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            {/* Backdrop overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[69] lg:hidden"
              aria-hidden="true"
            />

            <motion.div
              initial={{ opacity: 0, y: -16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -16, scale: 0.96 }}
              transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
              className="z-[70] fixed top-16 inset-x-4 max-w-md mx-auto p-5 rounded-3xl backdrop-blur-2xl bg-card/95 border border-border/80 shadow-2xl shadow-black/40 lg:hidden"
              role="dialog"
              aria-modal="true"
              aria-label="Mobile Navigation"
            >
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-border/60">
              <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-primary">
                Navigation
              </span>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-1 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted"
                aria-label="Close menu"
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex flex-col gap-1">
              {data.sections.map((section, idx) => {
                const isActive = activeId === section.id;
                return (
                  <motion.a
                    key={section.id}
                    href={`#${section.id}`}
                    onClick={(e) => handleNavClick(e, section.id)}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.03 }}
                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-mono uppercase tracking-wider transition-colors ${
                      isActive
                        ? "bg-primary/15 text-primary border border-primary/25 font-semibold"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                    }`}
                  >
                    <span>{section.title}</span>
                    {isActive && (
                      <span className="h-1.5 w-1.5 rounded-full bg-primary shadow-[0_0_6px_hsl(var(--primary))]" />
                    )}
                  </motion.a>
                );
              })}
            </div>

            <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-between gap-2">
              <a
                href={data.personalInfo.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost flex-1 py-2 text-[11px] font-mono uppercase tracking-wider flex items-center justify-center gap-1.5"
                onClick={() => setMobileMenuOpen(false)}
              >
                <span>Resume</span>
                <ArrowUpRight size={13} className="text-primary" />
              </a>
              <a
                href={`mailto:${data.personalInfo.email}`}
                className="btn-primary flex-1 py-2 text-[11px] font-mono uppercase tracking-wider flex items-center justify-center"
                onClick={() => setMobileMenuOpen(false)}
              >
                Contact
              </a>
            </div>
          </motion.div>
        </>
        )}
      </AnimatePresence>
    </>
  );
};

export default memo(Navbar);
