import { useEffect, useState } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { motion, AnimatePresence, useScroll, useSpring } from "framer-motion";
import data from "../data/data";
import ThemeToggle from "./ThemeToggle";
import PaletteSwitcher from "./PaletteSwitcher";
import { useAIContext } from "../context/useAIContext";
import { useScrollTo } from "../hooks/useScrollTo";
import BloubCloudMascot from "./mascot/BloubCloudMascot";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { openAI } = useAIContext();
  const scrollTo = useScrollTo();

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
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

  const handleNavClick = (event: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    event.preventDefault();
    scrollTo(id);
    setIsOpen(false);
  };

  const openLea = () => {
    openAI();
    setIsOpen(false);
  };

  return (
    <>
      {/* Scroll Progress Bar */}
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 inset-x-0 h-[2.5px] bg-gradient-to-r from-primary via-accent to-primary origin-left z-[100]"
      />

      <header className="fixed inset-x-0 top-0 z-50 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-8 sm:pt-5 safe-x">
        <nav
          className={`mx-auto flex max-w-7xl items-center justify-between rounded-2xl border px-3 py-2.5 transition-all duration-300 sm:px-4 ${
            scrolled
              ? "bg-card border-border shadow-[0_10px_35px_rgba(0,0,0,0.12)] dark:shadow-[0_10px_35px_rgba(0,0,0,0.5)]"
              : "bg-card border-border shadow-[0_2px_12px_rgba(0,0,0,0.06)] dark:shadow-[0_2px_12px_rgba(0,0,0,0.25)]"
          }`}
        >
          <a
            href="#home"
            onClick={(event) => handleNavClick(event, "home")}
            className="px-2 font-brand text-xl font-bold italic tracking-[-0.06em] text-foreground sm:text-2xl"
          >
            {data.personalInfo.name.split(" ")[0]}
            <span className="text-primary">.</span>
          </a>

          <div className="hidden items-center gap-1 lg:flex">
            {data.sections.slice(1).map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                onClick={(event) => handleNavClick(event, section.id)}
                className="rounded-xl px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:bg-primary/5 hover:text-foreground"
              >
                {section.title}
              </a>
            ))}
            <span className="mx-2 h-5 w-px bg-border" />
            <div className="flex items-center gap-1.5">
              <PaletteSwitcher />
              <ThemeToggle />
            </div>
            <button onClick={openLea} className="glass-btn-primary ml-1 min-h-10 px-3 text-[10px] uppercase tracking-[0.12em] flex items-center gap-1.5">
              <BloubCloudMascot size={22} lookAtPointer={false} interactive={false} glow={false} />
              <span>Ask Lea</span>
            </button>
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            <PaletteSwitcher />
            <ThemeToggle />
            <button
              onClick={() => setIsOpen(true)}
              className="touch-target inline-flex items-center justify-center rounded-xl border border-border bg-card text-foreground shadow-sm"
              aria-label="Open menu"
            >
              <Menu size={20} strokeWidth={1.5} />
            </button>
          </div>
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
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm lg:hidden"
              aria-label="Close menu"
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 320 }}
              className="fixed inset-y-0 right-0 z-[70] flex w-[min(100%,22rem)] flex-col border-l border-border bg-card p-5 shadow-2xl lg:hidden safe-top safe-bottom safe-x"
            >
              <div className="flex items-center justify-between border-b border-border pb-5">
                <span className="font-brand text-xl font-bold italic">Menu<span className="text-primary">.</span></span>
                <button onClick={() => setIsOpen(false)} className="touch-target rounded-xl border border-border bg-card" aria-label="Close menu">
                  <X size={20} strokeWidth={1.5} />
                </button>
              </div>
              <nav className="flex-1 py-6">
                {data.sections.map((section, index) => (
                  <motion.a
                    key={section.id}
                    href={`#${section.id}`}
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.04, duration: 0.2 }}
                    onClick={(event) => handleNavClick(event, section.id)}
                    className="flex items-center justify-between border-b border-border/60 px-1 py-4 text-lg font-medium text-foreground"
                  >
                    {section.title}
                    <ArrowUpRight size={16} className="text-primary" />
                  </motion.a>
                ))}
              </nav>
              <div className="flex items-center justify-between gap-3 border-t border-border pt-5">
                <button onClick={openLea} className="glass-btn-primary min-h-11 flex-1 text-sm flex items-center justify-center gap-2">
                  <BloubCloudMascot size={26} lookAtPointer={false} interactive={false} glow={false} />
                  <span>Ask Lea</span>
                </button>
                <div className="flex items-center gap-1.5">
                  <PaletteSwitcher />
                  <div className="rounded-xl border border-border bg-card"><ThemeToggle /></div>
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
