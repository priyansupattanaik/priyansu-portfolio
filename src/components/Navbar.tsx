import { useState, useEffect } from "react";
import { Menu, X, Sparkles, Monitor } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import data from "../data/data";
import ThemeToggle from "./ThemeToggle";
import { useAIContext } from "../context/AIContext";
import { useScrollTo } from "../hooks/useScrollTo";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { openAI } = useAIContext();
  const scrollTo = useScrollTo();

  // Optimized Scroll Listener
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20 && !scrolled) setScrolled(true);
      if (window.scrollY <= 20 && scrolled) setScrolled(false);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [scrolled]);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement | HTMLButtonElement>,
    id: string,
  ) => {
    e.preventDefault();
    scrollTo(id);
    setIsOpen(false);
  };

  return (
    <div className="fixed top-6 left-0 right-0 z-50 flex justify-center px-4 pointer-events-none">
      <nav
        className={`pointer-events-auto transition-all duration-500 ease-out rounded-full border ${
          scrolled
            ? "bg-background/70 backdrop-blur-xl border-white/10 shadow-2xl py-2 px-6"
            : "bg-background/40 backdrop-blur-md border-transparent py-3 px-8"
        }`}
      >
        <div className="flex items-center gap-8">
          {/* Logo */}
          <div className="flex-shrink-0">
            <a
              href="#"
              onClick={(e) => handleNavClick(e, "home")}
              className="text-2xl font-brand font-bold italic tracking-tighter text-foreground flex items-center gap-1"
            >
              {data.personalInfo.name.split(" ")[0]}
              <span className="text-primary">.</span>
            </a>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-1">
            <div className="flex items-center space-x-1">
              {data.sections.map((section) => (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  onClick={(e) => handleNavClick(e, section.id)}
                  className="px-4 py-2 rounded-full text-xs font-sans font-medium tracking-widest uppercase text-muted-foreground hover:text-foreground hover:bg-foreground/5 transition-all duration-300 cursor-pointer"
                >
                  {section.title}
                </a>
              ))}
            </div>
            
            <div className="h-4 w-[1px] bg-border/50 mx-4" />
            
            <ThemeToggle />
            
            <button
              onClick={() => {
                localStorage.setItem("layout_mode", "os");
                window.dispatchEvent(new Event("layoutModeChanged"));
              }}
              className="ml-2 flex items-center gap-1.5 px-4 py-2 rounded-full bg-muted/65 hover:bg-muted text-foreground border border-border transition-all duration-300 text-xs font-sans font-bold tracking-wider cursor-pointer"
              title="Switch to immersive OS Layout"
            >
              <Monitor size={12} />
              <span>OS Mode</span>
            </button>
            
            <button
              onClick={openAI}
              className="ml-2 flex items-center gap-2 px-5 py-2 rounded-full bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 transition-all duration-300 text-xs font-sans font-bold tracking-wider backdrop-blur-md group"
            >
              <span>Ask Lea</span>
              <Sparkles size={14} strokeWidth={1.5} className="group-hover:animate-pulse" />
            </button>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center gap-4">
            <ThemeToggle />
            <button
              onClick={() => {
                localStorage.setItem("layout_mode", "os");
                window.dispatchEvent(new Event("layoutModeChanged"));
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-muted text-foreground border border-border transition-colors text-xs font-sans font-bold tracking-wide"
            >
              <Monitor size={12} />
              <span>OS</span>
            </button>
            <button
              onClick={openAI}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary hover:bg-primary/20 transition-colors text-xs font-sans font-bold tracking-wide border border-primary/20"
            >
              <Sparkles size={12} strokeWidth={1.5} />
              <span>Lea</span>
            </button>

            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2 rounded-full text-foreground hover:bg-secondary focus:outline-none transition-colors"
              aria-label="Toggle menu"
            >
              {isOpen ? <X size={20} strokeWidth={1.5} /> : <Menu size={20} strokeWidth={1.5} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay - Full Screen */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, backdropFilter: "blur(0px)" }}
            animate={{ opacity: 1, backdropFilter: "blur(20px)" }}
            exit={{ opacity: 0, backdropFilter: "blur(0px)" }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 top-0 bg-background/90 z-40 md:hidden pt-24 px-6 h-screen pointer-events-auto flex flex-col items-center"
          >
            <div className="flex flex-col items-center space-y-8 w-full max-w-sm">
              {data.sections.map((section, idx) => (
                <motion.a
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1, duration: 0.5 }}
                  key={section.id}
                  href={`#${section.id}`}
                  onClick={(e) => handleNavClick(e, section.id)}
                  className="text-4xl font-display font-bold italic text-foreground hover:text-primary transition-colors cursor-pointer tracking-tight"
                >
                  {section.title}
                </motion.a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Navbar;
