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

        <div className="relative border-l-2 border-primary/20 ml-3 sm:ml-4 space-y-8 sm:space-y-12">
          {data.experience.map((exp) => (
            <motion.div
              key={exp.id}
              variants={techItem}
              className="relative pl-8 md:pl-12 group"
            >
              {/* Timeline Node */}
              <div className="absolute -left-[7px] top-6 z-20 flex items-center justify-center">
                <span className="h-3.5 w-3.5 rounded-full border-2 border-background bg-primary shadow-xs group-hover:scale-110 transition-transform duration-200" />
              </div>

              <div className="relative glass-card-interactive p-5 sm:p-8 depth-bevel transition-all duration-300 hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.15)] dark:hover:shadow-[0_20px_50px_-15px_rgba(0,0,0,0.65)] hover:-translate-y-1">
                {/* 3D top specular shine line */}
                <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-primary/30 to-transparent pointer-events-none opacity-60 group-hover:opacity-100 transition-opacity" />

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
                      <div className="flex items-center gap-1.5 glass-badge px-2 py-1 rounded-full shadow-sm">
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
