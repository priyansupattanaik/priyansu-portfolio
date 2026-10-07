import { useEffect, useState, memo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import data from "../data/data.tsx";
import { useScrollTo } from "../hooks/useScrollTo";
import { useActiveSection } from "../hooks/activeSection";

const DESKTOP_LINKS = [
  { id: "about", label: "About" },
  { id: "projects", label: "Work" },
  { id: "experience", label: "Experience" },
  { id: "skills", label: "Skills" },
];

const ALL_SECTION_IDS = data.sections.map((s) => s.id);

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useActiveSection(ALL_SECTION_IDS);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const scrollTo = useScrollTo();

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 768) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen]);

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

  const handleNavClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
      e.preventDefault();
      scrollTo(id);
      setActiveId(id);
      setMobileMenuOpen(false);
    },
    [scrollTo, setActiveId]
  );

  return (
    <>
      <header
        className={`sticky top-0 z-nav w-full transition-colors duration-200 ${
          scrolled
            ? "bg-black/85 backdrop-blur-md border-b border-white/[0.08]"
            : "bg-transparent border-b border-transparent"
        }`}
      >
        <div className="max-w-[1040px] mx-auto px-6 sm:px-8 h-16 flex items-center justify-between">
          {/* Logo Left */}
          <a
            href="#home"
            onClick={(e) => handleNavClick(e, "home")}
            className="font-display text-sm font-semibold tracking-tight text-[#F5F5F7] hover:text-white transition-colors"
            aria-label="Priyansu Pattanaik - Home"
          >
            {data.personalInfo.name.split(" ")[0]}
            <span className="text-[#0A84FF]">.</span>
          </a>

          {/* Desktop Right: 4 sparse links + Resume */}
          <div className="hidden md:flex items-center gap-7 text-xs font-mono">
            <nav aria-label="Main navigation" className="flex items-center gap-7">
              {DESKTOP_LINKS.map(({ id, label }) => {
                const isActive = activeId === id;
                return (
                  <a
                    key={id}
                    href={`#${id}`}
                    onClick={(e) => handleNavClick(e, id)}
                    className={`transition-colors duration-150 ${
                      isActive
                        ? "text-white font-medium"
                        : "text-[#A1A1A6] hover:text-[#F5F5F7]"
                    }`}
                  >
                    {label}
                  </a>
                );
              })}
            </nav>

            <span className="h-3 w-[1px] bg-white/[0.12]" aria-hidden="true" />

            <a
              href={data.personalInfo.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[#F5F5F7] hover:text-[#0A84FF] transition-colors"
            >
              <span>Resume</span>
              <ArrowUpRight size={12} className="text-[#0A84FF]" />
            </a>
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden p-2 -mr-2 text-[#A1A1A6] hover:text-white transition-colors"
            aria-label={mobileMenuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      {/* Sparse Mobile Menu Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-x-0 top-16 z-[60] bg-black/95 backdrop-blur-xl border-b border-white/[0.08] px-6 py-6 md:hidden"
          >
            <div className="flex flex-col gap-4 font-mono text-sm">
              {DESKTOP_LINKS.map(({ id, label }) => (
                <a
                  key={id}
                  href={`#${id}`}
                  onClick={(e) => handleNavClick(e, id)}
                  className={`py-1 transition-colors ${
                    activeId === id ? "text-white font-medium" : "text-[#A1A1A6] hover:text-white"
                  }`}
                >
                  {label}
                </a>
              ))}
              <div className="pt-4 border-t border-white/[0.08] flex items-center justify-between">
                <a
                  href={data.personalInfo.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm text-[#F5F5F7] hover:text-[#0A84FF]"
                >
                  <span>Resume</span>
                  <ArrowUpRight size={13} className="text-[#0A84FF]" />
                </a>
                <a
                  href={`mailto:${data.personalInfo.email}`}
                  className="text-xs text-[#0A84FF]"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Contact
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default memo(Navbar);
