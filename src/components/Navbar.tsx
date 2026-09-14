import { useEffect, useState, memo } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import data from "../data/data.tsx";
import ThemeToggle from "./ThemeToggle";
import { useScrollTo } from "../hooks/useScrollTo";
import { throttle } from "../utils/debounce";

const NAV_LINKS = data.sections.slice(1); // skip "home"

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState("home");
  const scrollTo = useScrollTo();

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 240, damping: 30, restDelta: 0.001 });

  useEffect(() => {
    const onScroll = throttle(() => {
      setScrolled(window.scrollY > 10);
    }, 100);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const ids = data.sections.map((s) => s.id);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveId(entry.target.id);
        }
      },
      { rootMargin: "-40% 0px -55% 0px", threshold: 0 }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    scrollTo(id);
  };

  return (
    <>
      {/* Scroll progress bar */}
      <motion.div
        style={{ scaleX }}
        className="z-progress fixed top-0 inset-x-0 h-[2px] bg-gradient-to-r from-primary/0 via-primary to-primary/0 origin-left pointer-events-none"
      />

      {/* Thin sticky top bar */}
      <header
        className={`z-nav fixed inset-x-0 top-0 h-12 flex items-center navbar transition-all duration-300 ${scrolled ? "navbar-scrolled" : ""}`}
      >
        <div className="w-full max-w-7xl mx-auto px-5 sm:px-8 flex items-center justify-between">

          {/* Logo */}
          <a
            href="#home"
            onClick={(e) => handleClick(e, "home")}
            className="font-display text-sm font-bold tracking-tight text-foreground hover:text-primary transition-colors duration-200"
          >
            {data.personalInfo.name.split(" ")[0]}
            <span className="text-primary">.</span>
          </a>

          {/* Desktop nav links — centered */}
          <nav className="hidden lg:flex items-center gap-0.5 absolute left-1/2 -translate-x-1/2">
            {NAV_LINKS.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                onClick={(e) => handleClick(e, section.id)}
                aria-current={activeId === section.id ? "true" : undefined}
                className={`px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.12em] rounded-full transition-all duration-200 ${
                  activeId === section.id
                    ? "text-primary bg-primary/10"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                }`}
              >
                {section.title}
              </a>
            ))}
          </nav>

          {/* Right: theme toggle */}
          <div className="flex items-center">
            <ThemeToggle />
          </div>
        </div>
      </header>
    </>
  );
};

export default memo(Navbar);
