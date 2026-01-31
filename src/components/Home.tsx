import { Suspense, lazy } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, Terminal } from "lucide-react";
import { usePortfolio } from "../hooks/usePortfolio";
import defaultData from "../data/data"; // Direct import for instant render
import { techContainer, techItem } from "../utils/tech-animations";

// LAZY LOAD 3D: Removes 'three.js' from the initial bundle (~500KB saved)
const ThreeBackground = lazy(() => import("./ui/ThreeBackground"));

const Home = () => {
  const { data } = usePortfolio(); // We ignore isLoading to prevent blocking
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 500], [0, 200]);
  const opacity = useTransform(scrollY, [0, 300], [1, 0]);

  // STRATEGY: Use fetched data if available, otherwise fallback to local data INSTANTLY.
  // This eliminates the white screen/spinner delay completely.
  const displayData = data || defaultData;
  const nameParts = displayData.personalInfo.name.split(" ");
  const firstName = nameParts[0];

  return (
    <section
      id="home"
      // Added a dark gradient fallback so the screen is never white while 3D loads
      className="relative min-h-screen flex items-center justify-center overflow-hidden bg-background bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-slate-900/20 via-[#0a0a0a] to-[#0a0a0a] px-4"
    >
      {/* Layer 0: 3D Engine (Lazy Loaded) */}
      <Suspense fallback={null}>
        <ThreeBackground />
      </Suspense>

      {/* Layer 1: Data Presentation (Renders Instantly) */}
      <motion.div
        variants={techContainer}
        initial="hidden"
        animate="show"
        style={{ y }}
        className="relative z-10 max-w-4xl mx-auto text-center flex flex-col items-center"
      >
        <motion.div variants={techItem} className="mb-6">
          <div className="inline-flex items-center gap-2 py-1 px-4 rounded-sm bg-blue-500/10 border border-blue-500/20 text-xs font-mono text-blue-500 tracking-widest uppercase">
            <Terminal size={12} />
            <span>System Online</span>
          </div>
        </motion.div>

        <motion.h1
          variants={techItem}
          className="text-5xl sm:text-7xl md:text-9xl font-bold tracking-tighter mb-6 text-foreground"
        >
          {firstName}
          <span className="text-blue-500">.</span>
        </motion.h1>

        <motion.h2
          variants={techItem}
          className="text-xl sm:text-2xl md:text-3xl text-muted-foreground font-light mb-8 tracking-wide uppercase"
        >
          {displayData.personalInfo.title}{" "}
          <span className="text-blue-500/50">//</span> Developer
        </motion.h2>

        <motion.div
          variants={techItem}
          className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto px-6 sm:px-0"
        >
          <a
            href="#projects"
            className="px-8 py-3 bg-foreground text-background rounded-sm font-mono text-sm hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
          >
            ./view_projects.sh
          </a>
          <a
            href={displayData.personalInfo.resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-8 py-3 bg-transparent border border-foreground/20 text-foreground rounded-sm font-mono text-sm hover:bg-foreground/5 transition-colors flex items-center justify-center gap-2"
          >
            ./download_cv.pdf
          </a>
        </motion.div>
      </motion.div>

      {/* Scroll Indicator */}
      <motion.a
        href="#about"
        style={{ opacity }}
        animate={{ y: [0, 5, 0] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 p-2 text-foreground/20"
      >
        <ArrowDown className="w-5 h-5" />
      </motion.a>
    </section>
  );
};

export default Home;
