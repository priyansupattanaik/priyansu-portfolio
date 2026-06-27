import { useState, useEffect } from "react";
import { Menu, X, Sparkles, Monitor, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import data from "../data/data";
import ThemeToggle from "./ThemeToggle";
import { useAIContext } from "../context/AIContext";
import { useScrollTo } from "../hooks/useScrollTo";
import MorphPanel from "./ui/ai-input";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { openAI } = useAIContext();
  const scrollTo = useScrollTo();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement | HTMLButtonElement>,
    id: string,
  ) => {
    e.preventDefault();
    scrollTo(id);
    setIsOpen(false);
  };

  const switchToOSMode = () => {
    localStorage.setItem("layout_mode", "os");
    window.dispatchEvent(new Event("layoutModeChanged"));
    setIsOpen(false);
  };

  const openLea = () => {
    openAI();
    setIsOpen(false);
  };

  return (
    <>
      <header className="fixed top-0 inset-x-0 z-50 flex justify-center px-4 pt-[max(0.75rem,env(safe-area-inset-top))] sm:pt-5 pointer-events-none safe-x">
        <nav
          className={`pointer-events-auto inline-flex items-center gap-3 sm:gap-6 glass-nav rounded-full pl-4 sm:pl-6 pr-2 sm:pr-3 py-2 transition-all duration-glass ease-glass ${
            scrolled ? "glass-nav-scrolled shadow-glass" : "border-white/5"
          }`}
        >
          <a
            href="#home"
            onClick={(e) => handleNavClick(e, "home")}
            className="text-lg sm:text-2xl font-brand font-bold italic tracking-tighter text-foreground whitespace-nowrap"
          >
            {data.personalInfo.name.split(" ")[0]}
            <span className="text-primary">.</span>
          </a>

          <div className="hidden md:flex items-center gap-1">
            {data.sections.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                onClick={(e) => handleNavClick(e, section.id)}
                className="px-3 lg:px-4 py-2 rounded-full text-[11px] font-sans font-medium tracking-widest uppercase text-glass-secondary hover:text-foreground hover:bg-white/5 transition-all duration-glass ease-glass"
              >
                {section.title}
              </a>
            ))}
            <div className="h-4 w-px bg-white/10 mx-2" />
            <ThemeToggle />
            <button
              onClick={switchToOSMode}
              className="glass-btn-secondary px-3 py-2 text-[11px] font-bold tracking-wider"
              title="Switch to OS layout"
            >
              <Monitor size={12} />
              <span>OS</span>
            </button>
            <MorphPanel className="ml-1" />
          </div>

          <button
            onClick={() => setIsOpen(true)}
            className="md:hidden touch-target inline-flex items-center justify-center rounded-full bg-white/5 border border-white/10 text-foreground"
            aria-label="Open menu"
          >
            <Menu size={20} strokeWidth={1.5} />
          </button>
        </nav>
      </header>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.button
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm md:hidden"
              aria-label="Close menu"
            />

            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 320 }}
              className="fixed inset-y-0 right-0 z-[70] w-[min(100%,20rem)] flex flex-col border-l border-white/10 bg-background/92 backdrop-blur-2xl md:hidden safe-top safe-bottom safe-x"
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
                <span className="font-brand font-bold italic text-lg">
                  Menu
                </span>
                <button
                  onClick={() => setIsOpen(false)}
                  className="touch-target inline-flex items-center justify-center rounded-full bg-white/5 text-foreground"
                  aria-label="Close menu"
                >
                  <X size={20} strokeWidth={1.5} />
                </button>
              </div>

              <nav className="flex-1 overflow-y-auto px-3 py-4">
                {data.sections.map((section, idx) => (
                  <motion.a
                    key={section.id}
                    href={`#${section.id}`}
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.04, duration: 0.2 }}
                    onClick={(e) => handleNavClick(e, section.id)}
                    className="flex items-center justify-between px-4 py-3.5 mb-1 rounded-xl text-foreground hover:bg-white/5 active:bg-white/10 transition-colors"
                  >
                    <span className="font-display text-lg tracking-wide">
                      {section.title}
                    </span>
                    <ChevronRight size={16} className="text-glass-secondary" />
                  </motion.a>
                ))}
              </nav>

              <div className="p-4 border-t border-white/10 space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={openLea}
                    className="glass-btn-ghost col-span-2 min-h-11 text-sm font-semibold"
                  >
                    <Sparkles size={15} strokeWidth={1.5} />
                    Ask Lea
                  </button>
                  <button
                    onClick={switchToOSMode}
                    className="glass-btn-secondary min-h-11 text-xs font-bold"
                  >
                    <Monitor size={14} />
                    OS Mode
                  </button>
                  <div className="flex items-center justify-center glass-badge rounded-full min-h-11">
                    <ThemeToggle />
                  </div>
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;