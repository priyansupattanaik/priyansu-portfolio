import { useEffect, useState } from "react";
import { Menu, X, Sparkles, ArrowUpRight } from "lucide-react";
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
      <header className="fixed inset-x-0 top-0 z-50 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-8 sm:pt-5 safe-x">
        <nav
          className={`mx-auto flex max-w-7xl items-center justify-between rounded-2xl border px-3 py-2.5 transition-all duration-glass ease-glass sm:px-4 ${
            scrolled
              ? "glass-nav-scrolled shadow-glass"
              : "border-border/70 bg-background/80 backdrop-blur-xl"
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
            <ThemeToggle />
            <button onClick={openLea} className="glass-btn-primary ml-1 min-h-10 px-3 text-[10px] uppercase tracking-[0.12em]">
              <Sparkles size={13} strokeWidth={1.5} /> Ask Lea
            </button>
          </div>

          <button
            onClick={() => setIsOpen(true)}
            className="touch-target inline-flex items-center justify-center rounded-xl border border-border bg-background/60 text-foreground lg:hidden"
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
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm lg:hidden"
              aria-label="Close menu"
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 320 }}
              className="fixed inset-y-0 right-0 z-[70] flex w-[min(100%,22rem)] flex-col border-l border-border bg-background p-5 shadow-2xl lg:hidden safe-top safe-bottom safe-x"
            >
              <div className="flex items-center justify-between border-b border-border pb-5">
                <span className="font-brand text-xl font-bold italic">Menu<span className="text-primary">.</span></span>
                <button onClick={() => setIsOpen(false)} className="touch-target rounded-xl border border-border" aria-label="Close menu">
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
              <div className="flex items-center gap-3 border-t border-border pt-5">
                <button onClick={openLea} className="glass-btn-primary min-h-11 flex-1 text-sm">
                  <Sparkles size={15} strokeWidth={1.5} /> Ask Lea
                </button>
                <div className="rounded-xl border border-border bg-background/60"><ThemeToggle /></div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
