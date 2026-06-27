import { motion } from "framer-motion";
import { Clock, Navigation, Cpu, ArrowUpRight } from "lucide-react";
import { usePortfolio } from "../hooks/usePortfolio";
import { techContainer, techItem } from "../utils/tech-animations";
import SectionHeader from "./ui/SectionHeader";

const Experience = () => {
  const { data } = usePortfolio();
  if (!data) return null;

  return (
    <section
      id="experience"
      className="section-pad max-w-5xl relative overflow-hidden"
    >
      <motion.div
        variants={techContainer}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-100px" }}
      >
        <SectionHeader title={data.personalInfo.sectionTitles.experience} />

        <div className="relative border-l border-white/10 ml-3 sm:ml-4 space-y-8 sm:space-y-12">
          {data.experience.map((exp) => (
            <motion.div
              key={exp.id}
              variants={techItem}
              className="relative pl-8 md:pl-12 group"
            >
              <div className="absolute -left-[5px] top-6 w-[9px] h-[9px] bg-background border border-primary/50 rounded-full group-hover:bg-primary transition-colors z-10 shadow-[0_0_10px_rgba(59,130,246,0.2)]" />

              <div className="relative glass-card-interactive p-5 sm:p-8">
                <div className="absolute top-0 right-0 p-2 opacity-5">
                  <Cpu size={64} strokeWidth={1.2} className="text-foreground" />
                </div>

                <div className="relative z-10">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-4 mb-6">
                    <div>
                      <h3 className="text-lg sm:text-xl font-mono font-bold text-foreground mb-1 group-hover:text-primary transition-colors">
                        {exp.title}
                      </h3>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground font-mono">
                        <span className="text-primary">@</span>
                        <span>{exp.company}</span>
                      </div>
                    </div>
                    <div className="flex flex-row sm:flex-col flex-wrap sm:items-end gap-2 sm:gap-1 text-[10px] font-mono text-muted-foreground uppercase tracking-wider">
                      <div className="flex items-center gap-1.5 glass-badge px-2 py-1 rounded-full">
                        <Clock size={10} strokeWidth={1.5} /> {exp.duration}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Navigation size={10} strokeWidth={1.5} /> {exp.location}
                      </div>
                    </div>
                  </div>

                  <ul className="space-y-3 mb-6">
                    {exp.description.map((item, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-3 text-sm text-muted-foreground/90 leading-relaxed font-light"
                      >
                        <span className="mt-1 text-primary text-[14px]">
                          •
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  {exp.website && (
                    <a
                      href={exp.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-xs font-mono text-primary hover:text-primary/80 border-b border-transparent hover:border-primary/50 pb-0.5 transition-all"
                    >
                      Visit Website <ArrowUpRight size={10} strokeWidth={1.5} />
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </section>
  );
};

export default Experience;
