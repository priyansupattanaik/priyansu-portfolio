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
      setIsVisible(window.scrollY > 400);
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
      className={`z-scrolltop fixed touch-target flex items-center justify-center rounded-full bg-[#0A0A0B]/90 backdrop-blur-md border border-white/[0.08] shadow-lg shadow-black/50 hover:border-white/[0.2] hover:-translate-y-0.5 active:scale-95 transition-all duration-300 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] lg:bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-[max(1rem,env(safe-area-inset-left))] group ${
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10 pointer-events-none"
      }`}
      aria-label="Scroll to top"
    >
      {/* Apple Circular Scroll Progress Ring */}
      <svg className="absolute inset-0 h-full w-full -rotate-90 p-0.5" viewBox="0 0 44 44">
        <circle
          cx="22"
          cy="22"
          r="19"
          className="stroke-white/[0.08]"
          strokeWidth="2"
          fill="none"
        />
        <motion.circle
          cx="22"
          cy="22"
          r="19"
          className="stroke-[#0A84FF]"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
          style={{ pathLength }}
        />
      </svg>
      <ArrowUp
        className="w-4 h-4 text-[#A1A1A6] group-hover:text-white transition-colors relative z-10"
        strokeWidth={2}
      />
    </button>
  );
};

export default memo(ScrollToTop);
