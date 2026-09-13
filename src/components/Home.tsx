import { motion } from "framer-motion";
import { ArrowDown, ArrowUpRight, MapPin } from "lucide-react";
import { usePortfolio } from "../hooks/usePortfolio";
import defaultData from "../data/data";
import { techContainer, techItem } from "../utils/tech-animations";
import { useScrollTo } from "../hooks/useScrollTo";
import { useAIContext } from "../context/useAIContext";
import Tilt3DCard from "./ui/Tilt3DCard";
import BloubCloudMascot from "./mascot/BloubCloudMascot";

const Home = () => {
  const { data } = usePortfolio();
  const scrollTo = useScrollTo();
  const { openAI } = useAIContext();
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
      className="relative mx-auto grid min-h-[min(860px,100dvh)] max-w-7xl items-center gap-10 sm:gap-14 px-5 pb-16 pt-24 sm:px-8 sm:pt-36 sm:pb-20 lg:grid-cols-[1.08fr_0.92fr] lg:gap-20 lg:pb-24"
    >
      <motion.div
        variants={techContainer}
        initial="hidden"
        animate="show"
        className="relative z-10"
      >
        <motion.div
          variants={techItem}
          className="mb-6 sm:mb-7 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1.5 text-[10px] font-mono uppercase tracking-[0.22em] text-primary"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-primary shadow-[0_0_0_4px_hsl(var(--primary)/0.12)]" />
          AI Engineer
        </motion.div>

        <motion.h1
          variants={techItem}
          className="max-w-4xl font-brand text-[clamp(2.5rem,9.5vw,8.5rem)] font-bold italic leading-[0.88] tracking-[-0.07em] text-foreground break-words sm:break-normal"
        >
          {firstName}
          <span className="text-primary">.</span>
          <span className="mt-2.5 block text-[0.42em] not-italic font-light tracking-[-0.04em] text-muted-foreground sm:mt-5">
            {lastName}
          </span>
        </motion.h1>

        <motion.p
          variants={techItem}
          className="mt-6 sm:mt-9 max-w-xl text-base leading-8 text-muted-foreground sm:text-lg"
        >
          {displayData.personalInfo.description}
        </motion.p>

        <motion.div variants={techItem} className="mt-8 sm:mt-9 flex flex-col gap-3 sm:flex-row w-full sm:w-auto">
          <a
            href="#projects"
            onClick={(event) => handleScrollTo(event, "projects")}
            className="glass-btn-primary min-h-12 w-full sm:w-auto px-6 py-3.5"
          >
            View work <ArrowUpRight size={15} strokeWidth={1.7} />
          </a>
          <a
            href={displayData.personalInfo.resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="glass-btn-secondary min-h-12 w-full sm:w-auto px-6 py-3.5"
          >
            View resume
          </a>
          <button
            type="button"
            onClick={openAI}
            className="glass-btn-ghost min-h-12 w-full sm:w-auto px-4 py-3.5 flex items-center justify-center gap-2 group cursor-pointer"
          >
            <BloubCloudMascot size={26} lookAtPointer={true} interactive={false} glow={false} />
            <span>Ask Lea</span>
          </button>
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
        <div className="absolute -inset-2 sm:-inset-5 rounded-[2rem] border border-primary/20 opacity-60 animate-float-subtle pointer-events-none hidden sm:block" />
        
        <Tilt3DCard maxTilt={6} scale={1.015}>
          <div className="glass-card relative overflow-hidden rounded-[1.75rem] p-3.5 shadow-glass-hover depth-bevel [transform-style:preserve-3d]">
            {/* 3D Floating Status Badge */}
            <div
              style={{ transform: "translateZ(36px)" }}
              className="absolute top-3 right-3 sm:top-6 sm:right-6 z-30 flex items-center gap-2 rounded-full border border-primary/30 bg-card/95 px-2.5 sm:px-3 py-1 shadow-[0_4px_16px_rgba(0,0,0,0.12)] dark:shadow-[0_8px_20px_rgba(0,0,0,0.6)] backdrop-blur-md"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              <span className="text-[10px] font-mono font-medium tracking-wider text-foreground uppercase">
                Available for work
              </span>
            </div>

            {/* Inner Image with 3D translateZ */}
            <div
              style={{ transform: "translateZ(20px)" }}
              className="relative aspect-[4/5] overflow-hidden rounded-[1.2rem] bg-muted shadow-inner [transform-style:preserve-3d]"
            >
              <img
                src={displayData.personalInfo.profileImage}
                alt={displayData.personalInfo.name}
                className="h-full w-full object-cover grayscale transition duration-700 hover:scale-105 hover:grayscale-0"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-5 pt-24 text-white">
                <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-white/70">Currently focused on</p>
                <p className="mt-1 text-lg font-medium">Useful, thoughtful digital products.</p>
              </div>
            </div>

            {/* Bottom bar with 3D elevation */}
            <div
              style={{ transform: "translateZ(28px)" }}
              className="flex items-center justify-between gap-4 px-2 pb-1 pt-4"
            >
              <div>
                <p className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                  Meet Lea <span className="text-[10px] font-mono font-medium px-1.5 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">AI BOT</span>
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">Reactive cloud mascot • Click to chat</p>
              </div>
              <button
                type="button"
                onClick={openAI}
                className="flex items-center justify-center rounded-full p-1 border border-primary/25 bg-primary/10 hover:bg-primary/20 hover:scale-105 active:scale-95 transition-all shadow-sm cursor-pointer"
                title="Chat with Lea"
              >
                <BloubCloudMascot size={40} lookAtPointer={true} interactive={true} />
              </button>
            </div>
          </div>
        </Tilt3DCard>
      </motion.div>

      <motion.button
        type="button"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        onClick={() => scrollTo("about")}
        className="hidden md:inline-flex absolute bottom-7 left-1/2 -translate-x-1/2 items-center gap-2 text-[10px] font-mono uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-primary"
        aria-label="Scroll to about"
      >
        Scroll to explore
        <ArrowDown size={14} className="animate-bounce" />
      </motion.button>
    </section>
  );
};

export default Home;
