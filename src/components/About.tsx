import { memo } from "react";
import { motion, type Variants } from "framer-motion";
import { Compass, Network, Activity, Cpu, Sparkles } from "lucide-react";
import { usePortfolio } from "../hooks/usePortfolio";

const EASE: [number, number, number, number] = [0.32, 0.72, 0, 1];

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 32, filter: "blur(8px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.75, ease: EASE } },
};

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};

const About = () => {
  const { data } = usePortfolio();
  if (!data) return null;

  return (
    <section id="about" className="section-pad">
      <motion.div
        variants={container}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-80px" }}
      >
        {/* Section header */}
        <motion.div variants={fadeUp} className="mb-14 sm:mb-18">
          <span className="section-eyebrow">
            <Sparkles size={10} className="text-primary" />
            About Me
          </span>
          <h2 className="section-title">Who I am.</h2>
          <div className="section-rule" />
        </motion.div>

        {/* Two-column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-10 lg:gap-16 items-start">

          {/* Left: Bio + stats */}
          <div className="space-y-8">
            <motion.blockquote
              variants={fadeUp}
              className="font-display text-2xl sm:text-3xl md:text-4xl font-light leading-[1.25] tracking-[-0.02em] text-foreground"
            >
              <span className="text-primary opacity-50 text-5xl leading-none font-serif mr-2">&ldquo;</span>
              {data.personalInfo.description}
            </motion.blockquote>

            <motion.div variants={fadeUp} className="flex flex-wrap gap-3 text-sm text-muted-foreground pt-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2">
                <Compass size={13} className="text-primary" strokeWidth={1.5} />
                Based in India
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2">
                <Network size={13} className="text-emerald-400" strokeWidth={1.5} />
                Open to Collaborations
              </span>
            </motion.div>

            {/* Stats row */}
            <motion.div variants={fadeUp} className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-2">
              {[
                { value: "2+", label: "Years of Journey", icon: Activity },
                { value: `${data.projects.length}+`, label: "Projects Shipped", icon: Cpu },
                { value: `${data.certifications.length}`, label: "Certifications", icon: Sparkles },
              ].map(({ value, label, icon: Icon }) => (
                <div key={label} className="card-dark p-5 sm:p-6 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-4xl sm:text-5xl font-black text-foreground leading-none">
                      {value}
                    </span>
                    <Icon size={22} strokeWidth={1.5} className="text-primary/40" />
                  </div>
                  <span className="text-[11px] uppercase tracking-widest text-muted-foreground">
                    {label}
                  </span>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Right: Profile image */}
          <motion.div variants={fadeUp} className="mx-auto w-full max-w-sm lg:max-w-none">
            <div className="relative rounded-2xl overflow-hidden border border-border bg-card aspect-[4/5]">
              <img
                src={data.personalInfo.profileImage}
                alt={data.personalInfo.name}
                width={420}
                height={525}
                decoding="async"
                fetchPriority="high"
                className="h-full w-full object-cover grayscale hover:grayscale-0 transition-all duration-700 hover:scale-105"
              />
              {/* Gradient overlay */}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-6 pt-24 text-white">
                <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-white/50">Currently focused on</p>
                <p className="mt-1 font-display text-base font-semibold">Useful, thoughtful AI products.</p>
              </div>
              {/* Available badge */}
              <div className="absolute top-4 right-4 flex items-center gap-2 rounded-full border border-primary/30 bg-black/70 px-3 py-1.5 backdrop-blur-md">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                </span>
                <span className="text-[10px] font-mono font-medium tracking-wider text-white uppercase">
                  Available
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
};

export default memo(About);
