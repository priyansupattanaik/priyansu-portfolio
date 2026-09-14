import { useEffect, useState, memo } from "react";
import { ArrowUp } from "lucide-react";
import { motion, useScroll, useSpring } from "framer-motion";
import { throttle } from "../utils/debounce";

const ScrollToTop = () => {
  const [isVisible, setIsVisible] = useState(false);
  const { scrollYProgress } = useScroll();
  const pathLength = useSpring(scrollYProgress, { stiffness: 300, damping: 35 });

  useEffect(() => {
    const toggleVisibility = throttle(() => {
      setIsVisible(window.pageYOffset > 400);
    }, 100);

    window.addEventListener("scroll", toggleVisibility, { passive: true });
    toggleVisibility();
    return () => window.removeEventListener("scroll", toggleVisibility);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <button
      onClick={scrollToTop}
      className={`z-scrolltop fixed touch-target flex items-center justify-center rounded-full bg-card border border-border shadow-[0_4px_16px_rgba(0,0,0,0.1)] dark:shadow-[0_4px_24px_rgba(0,0,0,0.5)] hover:shadow-[0_12px_32px_rgba(0,0,0,0.2)] dark:hover:shadow-[0_12px_32px_rgba(0,0,0,0.7)] hover:-translate-y-1 active:scale-95 transition-all duration-300 ease-ease-out-expo bottom-[calc(4.5rem+env(safe-area-inset-bottom))] lg:bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-[max(1rem,env(safe-area-inset-left))] group ${
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10 pointer-events-none"
      }`}
      aria-label="Scroll to top"
    >
      {/* 3D Circular Scroll Progress Ring */}
      <svg className="absolute inset-0 h-full w-full -rotate-90 p-0.5" viewBox="0 0 44 44">
        <circle
          cx="22"
          cy="22"
          r="19"
          className="stroke-border/40"
          strokeWidth="2.5"
          fill="none"
        />
        <motion.circle
          cx="22"
          cy="22"
          r="19"
          className="stroke-primary"
          strokeWidth="2.5"
          strokeLinecap="round"
          fill="none"
          style={{ pathLength }}
        />
      </svg>
      <ArrowUp className="w-4 h-4 text-foreground group-hover:text-primary group-hover:-translate-y-0.5 transition-all duration-200 relative z-10" strokeWidth={1.5} />
    </button>
  );
};

export default memo(ScrollToTop);
