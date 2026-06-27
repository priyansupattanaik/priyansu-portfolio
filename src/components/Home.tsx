import { motion } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { usePortfolio } from "../hooks/usePortfolio";
import defaultData from "../data/data";
import { techContainer, techItem } from "../utils/tech-animations";
import { useScrollTo } from "../hooks/useScrollTo";

const Home = () => {
  const { data } = usePortfolio();
  const scrollTo = useScrollTo();
  const displayData = data || defaultData;
  const firstName = displayData.personalInfo.name.split(" ")[0];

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
      className="relative flex min-h-[100dvh] flex-col items-center justify-center px-5 sm:px-6 pt-24 pb-16 sm:pt-28 sm:pb-20"
    >
      <motion.div
        variants={techContainer}
        initial="hidden"
        animate="show"
        className="relative z-10 w-full max-w-3xl text-center"
      >
        <motion.p
          variants={techItem}
          className="mb-4 text-[11px] font-mono uppercase tracking-[0.3em] text-primary sm:mb-6"
        >
          Portfolio
        </motion.p>

        <motion.h1
          variants={techItem}
          className="font-brand text-[clamp(3rem,15vw,7rem)] sm:text-[clamp(3.5rem,12vw,9rem)] font-bold italic leading-[0.92] tracking-tighter text-foreground"
        >
          {firstName}
          <span className="text-primary">.</span>
        </motion.h1>

        <motion.div
          variants={techItem}
          className="mx-auto mt-10 flex w-full max-w-xs flex-col gap-3 sm:mt-12 sm:max-w-none sm:flex-row sm:justify-center sm:gap-4"
        >
          <a
            href="#projects"
            onClick={handleScrollToProjects}
            className="glass-btn-primary min-h-12 w-full px-8 py-3.5 sm:w-auto"
          >
            View Work
          </a>
          <a
            href={displayData.personalInfo.resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="glass-btn-secondary min-h-12 w-full px-8 py-3.5 sm:w-auto"
          >
            Resume
          </a>
        </motion.div>
      </motion.div>

      <motion.button
        type="button"
        variants={techItem}
        initial="hidden"
        animate="show"
        onClick={handleScrollToAbout}
        className="absolute bottom-6 left-1/2 -translate-x-1/2 touch-target rounded-full p-2 text-glass-secondary sm:bottom-8"
        aria-label="Scroll to about"
      >
        <motion.span
          animate={{ y: [0, 4, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          className="inline-flex"
        >
          <ArrowDown className="h-5 w-5" />
        </motion.span>
      </motion.button>
    </section>
  );
};

export default Home;