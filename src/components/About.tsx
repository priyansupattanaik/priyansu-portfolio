import { motion } from "framer-motion";
import { Compass, Network, Cpu, Activity } from "lucide-react";
import { usePortfolio } from "../hooks/usePortfolio";
import { techContainer, techItem } from "../utils/tech-animations";
import SectionHeader from "./ui/SectionHeader";

const About = () => {
  const { data } = usePortfolio();
  if (!data) return null;

  return (
    <section id="about" className="section-pad">
      <motion.div
        variants={techContainer}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-100px" }}
        className="space-y-12"
      >
        <SectionHeader title="About Me" />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 auto-rows-[minmax(180px,auto)]">
          {/* Profile Node */}
          <motion.div
            variants={techItem}
            className="md:row-span-2 glass-card-interactive p-5 sm:p-8 flex flex-col justify-between overflow-hidden relative group glass-facet"
          >
            <div className="absolute inset-0 bg-gradient-to-tr from-primary/5 via-transparent to-purple-500/5 opacity-40 pointer-events-none" />
            <div className="relative z-10">
              <div className="w-24 h-24 rounded-sm overflow-hidden mb-6 border border-primary/30">
                <img
                  src={data.personalInfo.profileImage}
                  alt={data.personalInfo.name}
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
            className="md:col-span-2 glass-card-interactive p-5 sm:p-8 flex flex-col justify-center"
          >
            <div className="flex items-center gap-2 mb-4 text-xs text-primary uppercase tracking-widest font-medium">
              <span>My Story</span>
            </div>
            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed font-light">
              {data.personalInfo.description}
            </p>
          </motion.div>

          {/* Uptime Stat */}
          <motion.div
            variants={techItem}
            className="glass-card-interactive p-6 flex items-center justify-between group"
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
            className="glass-card-interactive p-6 flex items-center justify-between group"
          >
            <div>
              <span className="block text-4xl font-display font-bold text-foreground">
                {data.projects.length}+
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
