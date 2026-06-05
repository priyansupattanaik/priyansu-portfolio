import { motion } from "framer-motion";
import { Compass, Network, Cpu, Activity } from "lucide-react";
import { usePortfolio } from "../hooks/usePortfolio";
import { techContainer, techItem } from "../utils/tech-animations";

const About = () => {
  const { data } = usePortfolio();
  if (!data) return null;

  return (
    <section id="about" className="py-24 px-4 max-w-7xl mx-auto">
      <motion.div
        variants={techContainer}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-100px" }}
        className="space-y-12"
      >
        {/* Header */}
        <motion.div
          variants={techItem}
          className="flex items-center gap-4 mb-12"
        >
          <div className="h-px bg-primary/30 flex-1" />
          <h2 className="text-2xl md:text-4xl font-display font-medium tracking-[0.2em] uppercase text-foreground">
            {">"} KERNEL_INFO
          </h2>
          <div className="h-px bg-primary/30 flex-1" />
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-[minmax(180px,auto)]">
          {/* Profile Node */}
          <motion.div
            variants={techItem}
            className="md:row-span-2 rounded-xl border border-white/10 dark:border-white/5 bg-card/30 backdrop-blur-md p-8 flex flex-col justify-between overflow-hidden relative group hover:-translate-y-1 hover:border-primary/30 hover:shadow-[0_15px_30px_rgba(59,130,246,0.06)] transition-all duration-500 ease-out"
          >
            <div className="absolute inset-0 bg-gradient-to-tr from-primary/5 via-transparent to-purple-500/5 opacity-40 pointer-events-none" />
            <div className="relative z-10">
              <div className="w-24 h-24 rounded-sm overflow-hidden mb-6 border border-primary/30">
                <img
                  src={data.personalInfo.profileImage}
                  alt="User"
                  className="w-full h-full object-cover filter grayscale group-hover:grayscale-0 transition-all duration-500"
                />
              </div>
              <div className="space-y-3 text-sm font-light tracking-wide text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Compass size={14} strokeWidth={1.5} className="text-primary" />
                  <span>Based in India</span>
                </div>
                <div className="flex items-center gap-2">
                  <Network size={14} strokeWidth={1.5} className="text-emerald-500" />
                  <span>Open to Collaborations</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Bio Node */}
          <motion.div
            variants={techItem}
            className="md:col-span-2 rounded-xl border border-white/10 dark:border-white/5 bg-card/30 backdrop-blur-md p-8 flex flex-col justify-center hover:-translate-y-1 hover:border-primary/30 hover:shadow-[0_15px_30px_rgba(59,130,246,0.06)] transition-all duration-500 ease-out"
          >
            <div className="flex items-center gap-2 mb-4 text-xs text-primary uppercase tracking-widest font-medium">
              <span>My Story</span>
            </div>
            <p className="text-lg text-muted-foreground leading-relaxed font-light">
              {data.personalInfo.description}
            </p>
          </motion.div>

          {/* Uptime Stat */}
          <motion.div
            variants={techItem}
            className="rounded-xl border border-white/10 dark:border-white/5 bg-card/30 backdrop-blur-md p-6 flex items-center justify-between group hover:-translate-y-1 hover:border-primary/30 hover:shadow-[0_15px_30px_rgba(59,130,246,0.06)] transition-all duration-500 ease-out"
          >
            <div>
              <span className="block text-4xl font-display font-bold text-foreground">
                2+
              </span>
              <span className="text-xs uppercase tracking-widest text-muted-foreground font-medium">
                Years of Journey
              </span>
            </div>
            <Activity size={32} strokeWidth={1.5} className="text-primary/50 group-hover:text-primary transition-colors" />
          </motion.div>

          {/* Capacity Stat */}
          <motion.div
            variants={techItem}
            className="rounded-xl border border-white/10 dark:border-white/5 bg-card/30 backdrop-blur-md p-6 flex items-center justify-between group hover:-translate-y-1 hover:border-purple-500/30 hover:shadow-[0_15px_30px_rgba(168,85,247,0.06)] transition-all duration-500 ease-out"
          >
            <div>
              <span className="block text-4xl font-display font-bold text-foreground">
                15+
              </span>
              <span className="text-xs uppercase tracking-widest text-muted-foreground font-medium">
                Projects Completed
              </span>
            </div>
            <Cpu size={32} strokeWidth={1.5} className="text-purple-500/50 group-hover:text-purple-400 transition-colors" />
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
};

export default About;
