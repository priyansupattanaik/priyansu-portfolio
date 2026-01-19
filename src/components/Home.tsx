import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, Terminal, Loader2 } from "lucide-react";
import { usePortfolio } from "../hooks/usePortfolio"; // Hook
import ThreeBackground from "./ui/ThreeBackground";
import { techContainer, techItem } from "../utils/tech-animations";

const Home = () => {
  const { data, isLoading } = usePortfolio(); // Use Hook
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 500], [0, 200]);
  const opacity = useTransform(scrollY, [0, 300], [1, 0]);

  if (isLoading || !data)
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="animate-spin text-blue-500" />
      </div>
    );

  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center justify-center overflow-hidden bg-background px-4"
    >
      {/* Layer 0: 3D Visualization Engine */}
      <ThreeBackground />

      {/* Layer 1: Data Presentation */}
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
          {data.personalInfo.name.split(" ")[0]}
          <span className="text-blue-500">.</span>
        </motion.h1>

        <motion.h2
          variants={techItem}
          className="text-xl sm:text-2xl md:text-3xl text-muted-foreground font-light mb-8 tracking-wide uppercase"
        >
          {data.personalInfo.title} <span className="text-blue-500/50">//</span>{" "}
          Developer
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
            href={data.personalInfo.resumeUrl}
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
