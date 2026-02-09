import { useState, useEffect } from "react";
import { Menu, X, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import data from "../data/data";
import ThemeToggle from "./ThemeToggle";
import { useAIContext } from "../context/AIContext";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { openAI } = useAIContext();

  // Optimized Scroll Listener
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20 && !scrolled) setScrolled(true);
      if (window.scrollY <= 20 && scrolled) setScrolled(false);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [scrolled]);

  // FIX: Custom Scroll Handler to account for Fixed Navbar
  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    id: string,
  ) => {
    e.preventDefault(); // Prevent default anchor jump
    const element = document.getElementById(id);
    if (element) {
      const headerOffset = 80; // Height of your Navbar
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.scrollY - headerOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });
      setIsOpen(false); // Close mobile menu after clicking
    }
  };

  return (
    <div className="fixed top-6 left-0 right-0 z-50 flex justify-center px-4 pointer-events-none">
      <nav
        className={`pointer-events-auto transition-all duration-300 rounded-full border ${
          scrolled
            ? "bg-background/80 backdrop-blur-xl border-white/10 shadow-lg py-2 px-6"
            : "bg-background/50 backdrop-blur-md border-transparent py-3 px-8"
        }`}
      >
        <div className="flex items-center gap-8">
          {/* Logo */}
          <div className="flex-shrink-0">
            <a
              href="#"
              onClick={(e) => handleNavClick(e, "home")}
              className="text-xl font-bold tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70"
            >
              {data.personalInfo.name.split(" ")[0]}
              <span className="text-blue-500">.</span>
            </a>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-6">
            <div className="flex items-center space-x-1">
              {data.sections.map((section) => (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  onClick={(e) => handleNavClick(e, section.id)}
                  className="px-3 py-1.5 rounded-full text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-all duration-200 cursor-pointer"
                >
                  {section.title}
                </a>
              ))}
            </div>
            
            <div className="h-4 w-[1px] bg-border mx-2" />
            
            <ThemeToggle />
            
            <button
              onClick={openAI}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 transition-colors text-sm font-medium"
            >
              <span>Ask Me</span>
              <Sparkles size={14} />
            </button>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center gap-4">
            <button
              onClick={openAI}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary hover:bg-primary/20 transition-colors text-xs font-medium"
            >
              <Sparkles size={12} />
              <span>Ask AI</span>
            </button>

            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2 rounded-full text-foreground hover:bg-secondary focus:outline-none transition-colors"
              aria-label="Toggle menu"
            >
              {isOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay - Full Screen */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 top-0 bg-background/95 backdrop-blur-xl z-40 md:hidden pt-24 px-4 h-screen pointer-events-auto"
          >
            <div className="flex flex-col items-center space-y-6">
              {data.sections.map((section, idx) => (
                <motion.a
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  key={section.id}
                  href={`#${section.id}`}
                  onClick={(e) => handleNavClick(e as any, section.id)}
                  className="text-2xl font-bold text-foreground/80 hover:text-blue-500 cursor-pointer"
                >
                  {section.title}
                </motion.a>
              ))}
              <div className="pt-8 flex gap-4">
                <ThemeToggle />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Navbar;
