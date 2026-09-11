import { motion } from "framer-motion";
import { ArrowDown, ArrowUpRight, MapPin, Sparkles } from "lucide-react";
import { usePortfolio } from "../hooks/usePortfolio";
import defaultData from "../data/data";
import { techContainer, techItem } from "../utils/tech-animations";
import { useScrollTo } from "../hooks/useScrollTo";

const Home = () => {
  const { data } = usePortfolio();
  const scrollTo = useScrollTo();
  const displayData = data || defaultData;
  const [firstName, ...restOfName] = displayData.personalInfo.name.split(" ");
  const lastName = restOfName.join(" ");

  const handleScrollTo = (event: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    event.preventDefault();
    scrollTo(id);
  };

  return (
    <section
      id="home"
      className="relative mx-auto grid min-h-[min(860px,100dvh)] max-w-7xl items-center gap-14 px-5 pb-20 pt-32 sm:px-8 sm:pt-36 lg:grid-cols-[1.08fr_0.92fr] lg:gap-20 lg:pb-24"
    >
      <motion.div
        variants={techContainer}
        initial="hidden"
        animate="show"
        className="relative z-10"
      >
        <motion.div
          variants={techItem}
          className="mb-7 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1.5 text-[10px] font-mono uppercase tracking-[0.22em] text-primary"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-primary shadow-[0_0_0_4px_hsl(var(--primary)/0.12)]" />
          AI Engineer
        </motion.div>

        <motion.h1
          variants={techItem}
          className="max-w-4xl font-brand text-[clamp(3.5rem,11vw,8.5rem)] font-bold italic leading-[0.86] tracking-[-0.07em] text-foreground"
        >
          {firstName}
          <span className="text-primary">.</span>
          <span className="mt-3 block text-[0.42em] not-italic font-light tracking-[-0.04em] text-muted-foreground sm:mt-5">
            {lastName}
          </span>
        </motion.h1>

        <motion.p
          variants={techItem}
          className="mt-9 max-w-xl text-base leading-8 text-muted-foreground sm:text-lg"
        >
          {displayData.personalInfo.description}
        </motion.p>

        <motion.div variants={techItem} className="mt-9 flex flex-col gap-3 sm:flex-row">
          <a
            href="#projects"
            onClick={(event) => handleScrollTo(event, "projects")}
            className="glass-btn-primary min-h-12 px-6 py-3.5"
          >
            View work <ArrowUpRight size={15} strokeWidth={1.7} />
          </a>
          <a
            href={displayData.personalInfo.resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="glass-btn-secondary min-h-12 px-6 py-3.5"
          >
            View resume
          </a>
        </motion.div>

        <motion.div
          variants={techItem}
          className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-muted-foreground"
        >
          <span className="inline-flex items-center gap-2">
            <MapPin size={14} className="text-primary" /> India
          </span>
          <span className="h-1 w-1 rounded-full bg-border" />
          <span>{displayData.projects.length}+ shipped projects</span>
          <span className="h-1 w-1 rounded-full bg-border" />
          <span>{displayData.certifications.length} certifications</span>
        </motion.div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.25, ease: [0.25, 0.1, 0.25, 1] }}
        className="relative z-10 mx-auto w-full max-w-md lg:justify-self-end"
      >
        <div className="absolute -inset-5 rounded-[2rem] border border-primary/10" />
        <div className="glass-card relative overflow-hidden rounded-[1.75rem] p-3 shadow-glass-hover">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[1.2rem] bg-muted">
            <img
              src={displayData.personalInfo.profileImage}
              alt={displayData.personalInfo.name}
              className="h-full w-full object-cover grayscale transition duration-700 hover:scale-105 hover:grayscale-0"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent p-5 pt-24 text-white">
              <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-white/70">Currently focused on</p>
              <p className="mt-1 text-lg font-medium">Useful, thoughtful digital products.</p>
            </div>
          </div>
          <div className="flex items-center justify-between gap-4 px-2 pb-1 pt-4">
            <div>
              <p className="text-sm font-semibold text-foreground">Let’s build something clear.</p>
              <p className="mt-1 text-xs text-muted-foreground">Open to meaningful collaborations</p>
            </div>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-primary/20 bg-primary/10 text-primary">
              <Sparkles size={17} strokeWidth={1.5} />
            </div>
          </div>
        </div>
      </motion.div>

      <motion.button
        type="button"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        onClick={() => scrollTo("about")}
        className="absolute bottom-7 left-1/2 inline-flex -translate-x-1/2 items-center gap-2 text-[10px] font-mono uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-primary"
        aria-label="Scroll to about"
      >
        Scroll to explore
        <ArrowDown size={14} className="animate-bounce" />
      </motion.button>
    </section>
  );
};

export default Home;
