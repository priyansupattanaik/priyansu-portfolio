import { useEffect, useState, memo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import data from "../data/data.tsx";
import { useScrollTo } from "../hooks/useScrollTo";
import { useActiveSection } from "../hooks/activeSection";
import { MandalaMotif } from "./IndiaMotifs";

const NAV_LINKS = [
  { id: "about", label: "About" },
  { id: "projects", label: "Work" },
  { id: "experience", label: "Experience" },
  { id: "india-roots", label: "Roots" },
  { id: "skills", label: "Skills" },
  { id: "certifications", label: "Credentials" },
  { id: "contact", label: "Contact" },
];

const ALL_SECTION_IDS = [
  "home",
  "about",
  "projects",
  "experience",
  "india-roots",
  "skills",
  "certifications",
  "contact",
];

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
      if (window.innerWidth >= 1024) {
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
        className={`sticky top-0 z-nav w-full transition-all duration-300 ${
          scrolled ? "navbar-sarvam-scrolled" : "navbar-sarvam"
        }`}
      >
        <div className="w-[88%] md:w-10/12 2xl:max-w-[1280px] mx-auto py-3.5 flex items-center justify-between">
          {/* Brand Wordmark Left: Contemporary wide font with mandala badge */}
          <a
            href="#home"
            onClick={(e) => handleNavClick(e, "home")}
            className="flex items-center gap-2.5 group cursor-pointer"
            aria-label="Priyansu Pattanaik — Home"
          >
            <span className="flex items-center justify-center w-8 h-8 rounded-full bg-saffron-50 border border-saffron-200/80 text-saffron-600 transition-transform duration-300 group-hover:rotate-45">
              <MandalaMotif size={20} className="w-5 h-5" />
            </span>
            <div className="flex flex-col">
              <span className="font-sans font-semibold tracking-[-0.02em] text-[15px] sm:text-[16px] text-[#1F1F1F] group-hover:text-saffron-600 transition-colors">
                Priyansu Pattanaik
              </span>
              <span className="text-[10px] font-mono text-[#767676] tracking-wider uppercase -mt-0.5">
                India · Systems
              </span>
            </div>
          </a>

          {/* Desktop Nav Links (Center / Right) */}
          <nav
            aria-label="Main navigation"
            className="hidden lg:flex items-center gap-1 xl:gap-2 text-[14px] font-sans"
          >
            {NAV_LINKS.map(({ id, label }) => {
              const isActive = activeId === id;
              return (
                <a
                  key={id}
                  href={`#${id}`}
                  onClick={(e) => handleNavClick(e, id)}
                  className={`px-3 py-1.5 rounded-full transition-colors duration-150 ${
                    isActive
                      ? "text-[#1F1F1F] font-semibold bg-[#F0F0F0]"
                      : "text-[#4A4A4A] hover:text-[#1F1F1F] hover:bg-[#F5F5F5]"
                  }`}
                >
                  {label}
                </a>
              );
            })}
          </nav>

          {/* Right Action: Sarvam style pill Resume CTA */}
          <div className="hidden lg:flex items-center gap-3">
            <a
              href={data.personalInfo.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-sarvam-secondary text-xs px-4 py-2"
            >
              <span>Resume</span>
              <ArrowUpRight size={13} className="text-saffron-500" />
            </a>
            <a
              href={`mailto:${data.personalInfo.email}`}
              className="btn-sarvam-primary text-xs px-4 py-2"
            >
              <span>Get in touch</span>
            </a>
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden p-2 -mr-2 text-[#4A4A4A] hover:text-[#1F1F1F] transition-colors rounded-full hover:bg-[#F5F5F5]"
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
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-x-0 top-[61px] z-[60] bg-white/95 backdrop-blur-xl border-b border-[#1F1F1F]/10 px-6 py-6 lg:hidden shadow-lg"
          >
            <div className="flex flex-col gap-3 font-sans text-sm">
              {NAV_LINKS.map(({ id, label }) => (
                <a
                  key={id}
                  href={`#${id}`}
                  onClick={(e) => handleNavClick(e, id)}
                  className={`py-2 px-3 rounded-lg transition-colors ${
                    activeId === id
                      ? "text-saffron-600 font-semibold bg-saffron-50"
                      : "text-[#4A4A4A] hover:text-[#1F1F1F] hover:bg-[#F5F5F5]"
                  }`}
                >
                  {label}
                </a>
              ))}
              <div className="pt-4 border-t border-[#1F1F1F]/10 flex flex-col gap-2.5">
                <a
                  href={data.personalInfo.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-sarvam-secondary w-full py-2.5 text-xs font-mono justify-center"
                >
                  <span>View Resume</span>
                  <ArrowUpRight size={13} className="text-saffron-500" />
                </a>
                <a
                  href={`mailto:${data.personalInfo.email}`}
                  className="btn-sarvam-primary w-full py-2.5 text-xs font-mono justify-center"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <span>Connect directly</span>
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
