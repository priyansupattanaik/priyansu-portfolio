import { motion } from "framer-motion";
import { Compass, Network, Cpu, Activity } from "lucide-react";
import { usePortfolio } from "../hooks/usePortfolio";
import { techContainer, techItem } from "../utils/tech-animations";
import SectionHeader from "./ui/SectionHeader";
import Tilt3DCard from "./ui/Tilt3DCard";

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
        <SectionHeader title={data.personalInfo.sectionTitles.about || "About Me"} />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 auto-rows-[minmax(180px,auto)]">
          {/* Profile Node with 3D Tilt */}
          <motion.div
            variants={techItem}
            className="md:row-span-2 h-full"
          >
            <Tilt3DCard maxTilt={6} className="h-full">
              <div className="glass-card-interactive p-5 sm:p-8 flex flex-col justify-between overflow-hidden relative group glass-facet depth-bevel h-full [transform-style:preserve-3d]">
                <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 via-transparent to-accent/10 opacity-50 pointer-events-none" />
                <div className="relative z-10 [transform-style:preserve-3d]">
                  <div
                    style={{ transform: "translateZ(20px)" }}
                    className="w-24 h-24 rounded-2xl overflow-hidden mb-6 border border-primary/30 shadow-md [transform-style:preserve-3d]"
                  >
                    <img
                      src={data.personalInfo.profileImage}
                      alt={data.personalInfo.name}
                      className="w-full h-full object-cover filter grayscale group-hover:grayscale-0 transition-all duration-500"
                    />
                  </div>
                  <div
                    style={{ transform: "translateZ(26px)" }}
                    className="space-y-3 text-sm font-light tracking-wide text-muted-foreground"
                  >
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
              </div>
            </Tilt3DCard>
          </motion.div>

          {/* Bio Node */}
          <motion.div
            variants={techItem}
            className="md:col-span-2 glass-card-interactive p-5 sm:p-8 flex flex-col justify-center depth-bevel"
          >
            <div className="flex items-center gap-2 mb-4 text-xs text-primary uppercase tracking-widest font-medium">
              <span>My Story</span>
            </div>
            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed font-light">
              {data.personalInfo.description}
            </p>
          </motion.div>

          {/* Uptime Stat with 3D Tilt */}
          <motion.div variants={techItem} className="h-full">
            <Tilt3DCard maxTilt={8} className="h-full">
              <div className="glass-card-interactive p-6 flex items-center justify-between group depth-bevel h-full [transform-style:preserve-3d]">
                <div style={{ transform: "translateZ(20px)" }}>
                  <span className="block text-4xl font-display font-bold text-foreground">
                    2+
                  </span>
                  <span className="text-xs uppercase tracking-widest text-muted-foreground font-medium">
                    Years of Journey
                  </span>
                </div>
                <div style={{ transform: "translateZ(28px)" }}>
                  <Activity size={32} strokeWidth={1.5} className="text-primary/50 group-hover:text-primary transition-colors" />
                </div>
              </div>
            </Tilt3DCard>
          </motion.div>

          {/* Capacity Stat with 3D Tilt */}
          <motion.div variants={techItem} className="h-full">
            <Tilt3DCard maxTilt={8} className="h-full">
              <div className="glass-card-interactive p-6 flex items-center justify-between group depth-bevel h-full [transform-style:preserve-3d]">
                <div style={{ transform: "translateZ(20px)" }}>
                  <span className="block text-4xl font-display font-bold text-foreground">
                    {data.projects.length}+
                  </span>
                  <span className="text-xs uppercase tracking-widest text-muted-foreground font-medium">
                    Projects Completed
                  </span>
                </div>
                <div style={{ transform: "translateZ(28px)" }}>
                  <Cpu size={32} strokeWidth={1.5} className="text-primary/50 group-hover:text-primary transition-colors" />
                </div>
              </div>
            </Tilt3DCard>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
};

export default About;
