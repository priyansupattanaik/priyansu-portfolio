import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Home, User, Zap, FolderOpen, Briefcase, Mail } from "lucide-react";
import { useScrollTo } from "../hooks/useScrollTo";

import { throttle } from "../utils/debounce";

const ITEMS = [
  { id: "home",       icon: Home,       label: "Home" },
  { id: "about",      icon: User,       label: "About" },
  { id: "skills",     icon: Zap,        label: "Skills" },
  { id: "projects",   icon: FolderOpen, label: "Projects" },
  { id: "experience", icon: Briefcase,  label: "Exp" },
  { id: "contact",    icon: Mail,       label: "Contact" },
];

const MobileBottomNav = () => {
  const scrollTo = useScrollTo();
  const [activeId, setActiveId] = useState("home");

  useEffect(() => {
    const onScroll = throttle(() => {
      const isAtBottom =
        window.scrollY > 100 &&
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 60;
      if (isAtBottom) {
        setActiveId("contact");
      }
    }, 100);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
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
    ITEMS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  return (
    <motion.nav
      initial={{ y: 80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.32, 0.72, 0, 1], delay: 0.3 }}
      className="lg:hidden z-mobile-nav fixed inset-x-0 bottom-0 mobile-nav"
      style={{ paddingBottom: "max(env(safe-area-inset-bottom, 0px), 4px)" }}
      aria-label="Mobile navigation"
    >
      <div className="flex items-stretch justify-around px-1 h-16">
        {ITEMS.map(({ id, icon: Icon, label }) => {
          const isActive = activeId === id;
          return (
            <button
              key={id}
              onClick={() => { scrollTo(id); setActiveId(id); }}
              className="flex min-h-11 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 relative"
              aria-label={label}
              aria-current={isActive ? "true" : undefined}
            >
              {/* Active glow dot above icon */}
              <span
                className={`absolute top-1.5 left-1/2 -translate-x-1/2 h-0.5 w-5 rounded-full transition-all duration-300 ${
                  isActive ? "bg-primary opacity-100" : "opacity-0"
                }`}
                style={isActive ? { boxShadow: "0 0 8px hsl(var(--primary) / 0.8)" } : {}}
              />
              <Icon
                className={isActive ? "text-primary" : "text-muted-foreground"}
                size={18}
                strokeWidth={isActive ? 2 : 1.5}
              />
              <span className={`max-w-full truncate px-0.5 text-[10px] leading-none ${isActive ? "text-primary" : "text-muted-foreground"}`}>
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </motion.nav>
  );
};

export default MobileBottomNav;
