import { motion } from "framer-motion";
import { MapPin, Globe, Cpu, Zap, Terminal } from "lucide-react";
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
          <div className="h-px bg-blue-500/30 flex-1" />
          <h2 className="text-3xl md:text-5xl font-bold font-mono tracking-tighter text-blue-500/80">
            {">"} KERNEL_INFO
          </h2>
          <div className="h-px bg-blue-500/30 flex-1" />
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-[minmax(180px,auto)]">
          {/* Profile Node */}
          <motion.div
            variants={techItem}
            className="md:row-span-2 rounded-md border border-blue-500/20 bg-blue-950/5 p-6 flex flex-col justify-between overflow-hidden relative group"
          >
            <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:20px_20px]" />
            <div className="relative z-10">
              <div className="w-24 h-24 rounded-sm overflow-hidden mb-6 border border-blue-500/30">
                <img
                  src={data.personalInfo.profileImage}
                  alt="User"
                  className="w-full h-full object-cover filter grayscale group-hover:grayscale-0 transition-all duration-500"
                />
              </div>
              <div className="space-y-2 font-mono text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin size={14} className="text-blue-500" />
                  <span>LOCATION: India</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Globe size={14} className="text-green-500" />
                  <span>STATUS: Online / Open</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Bio Node */}
          <motion.div
            variants={techItem}
            className="md:col-span-2 rounded-md border border-white/10 bg-white/5 p-8 flex flex-col justify-center backdrop-blur-sm"
          >
            <div className="flex items-center gap-2 mb-4 text-xs font-mono text-muted-foreground uppercase tracking-widest">
              <Terminal size={12} />
              <span>Bio_Description.txt</span>
            </div>
            <p className="text-lg text-muted-foreground leading-relaxed font-light">
              {data.personalInfo.description}
            </p>
          </motion.div>

          {/* Uptime Stat */}
          <motion.div
            variants={techItem}
            className="rounded-md border border-white/10 bg-white/5 p-6 flex items-center justify-between group hover:border-blue-500/30 transition-colors"
          >
            <div>
              <span className="block text-4xl font-mono font-bold text-foreground">
                2+
              </span>
              <span className="text-xs font-mono text-blue-500 uppercase tracking-widest">
                Years_Uptime
              </span>
            </div>
            <Zap className="text-blue-500/50 w-8 h-8 group-hover:text-blue-400 transition-colors" />
          </motion.div>

          {/* Capacity Stat */}
          <motion.div
            variants={techItem}
            className="rounded-md border border-white/10 bg-white/5 p-6 flex items-center justify-between group hover:border-purple-500/30 transition-colors"
          >
            <div>
              <span className="block text-4xl font-mono font-bold text-foreground">
                ∞
              </span>
              <span className="text-xs font-mono text-purple-500 uppercase tracking-widest">
                Lines_Compiled
              </span>
            </div>
            <Cpu className="text-purple-500/50 w-8 h-8 group-hover:text-purple-400 transition-colors" />
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
};

export default About;
