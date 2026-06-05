import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { usePortfolio } from "../hooks/usePortfolio";
import defaultData from "../data/data"; // Direct import for instant render
import { techContainer, techItem } from "../utils/tech-animations";
import { useScrollTo } from "../hooks/useScrollTo";

// LAZY LOAD: Interactive Raycast animated background via UnicornStudio
import { Component as RaycastBackground } from "./ui/raycast-animated-background";

const Home = () => {
  const { data } = usePortfolio(); // We ignore isLoading to prevent blocking
  const { scrollY } = useScroll();
  const scrollTo = useScrollTo();
  
  const y = useTransform(scrollY, [0, 500], [0, 200]);
  const opacity = useTransform(scrollY, [0, 300], [1, 0]);

  // STRATEGY: Use fetched data if available, otherwise fallback to local data INSTANTLY.
  // This eliminates the white screen/spinner delay completely.
  const displayData = data || defaultData;
  const nameParts = displayData.personalInfo.name.split(" ");
  const firstName = nameParts[0];

  const handleScrollToProjects = (e: React.MouseEvent) => {
    e.preventDefault();
    scrollTo("projects");
  };

  const handleScrollToAbout = (e: React.MouseEvent) => {
    e.preventDefault();
    scrollTo("about");
  };

  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center justify-center overflow-hidden bg-transparent px-4"
    >
      {/* Layer 0: Raycast Animated Background (Inverted in light mode to turn black background white while preserving red lines) */}
      <div className="absolute inset-0 z-0 pointer-events-auto [filter:invert(1)_hue-rotate(180deg)] dark:filter-none transition-all duration-500">
        <RaycastBackground />
      </div>

      {/* Layer 1: Data Presentation (Renders Instantly) */}
      <motion.div
        variants={techContainer}
        initial="hidden"
        animate="show"
        style={{ y }}
        className="relative z-10 max-w-4xl mx-auto text-center flex flex-col items-center"
      >


        <motion.h1
          variants={techItem}
          className="text-[clamp(3.5rem,12vw,9rem)] font-brand font-bold italic tracking-tighter mb-4 text-foreground leading-[0.9]"
        >
          {firstName}
          <span className="text-primary">.</span>
        </motion.h1>

        <motion.h2
          variants={techItem}
          className="text-lg sm:text-xl md:text-2xl text-muted-foreground font-sans font-light mb-10 tracking-[0.2em] uppercase"
        >
          {displayData.personalInfo.title}{" "}
          <span className="text-secondary-foreground/50 mx-2">—</span> Developer
        </motion.h2>

        <motion.div
          variants={techItem}
          className="flex flex-col sm:flex-row gap-5 w-full sm:w-auto px-6 sm:px-0"
        >
          <a
            href="#projects"
            onClick={handleScrollToProjects}
            className="px-10 py-3.5 bg-foreground text-background rounded-full font-sans font-medium text-sm hover:opacity-90 transition-all shadow-lg shadow-foreground/10 hover:shadow-foreground/20 flex items-center justify-center gap-2"
          >
            View Work
          </a>
          <a
            href={displayData.personalInfo.resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-10 py-3.5 bg-transparent border border-foreground/20 text-foreground rounded-full font-sans font-medium text-sm hover:bg-foreground/5 transition-all flex items-center justify-center gap-2 backdrop-blur-sm"
          >
            Resume
          </a>
        </motion.div>
      </motion.div>

      {/* Scroll Indicator */}
      <motion.a
        href="#about"
        onClick={handleScrollToAbout}
        style={{ opacity }}
        animate={{ y: [0, 5, 0] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 p-2 text-foreground/20 cursor-pointer"
      >
        <ArrowDown className="w-5 h-5" />
      </motion.a>
    </section>
  );
};

export default Home;
