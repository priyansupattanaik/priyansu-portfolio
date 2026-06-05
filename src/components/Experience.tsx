import { motion } from "framer-motion";
import { Clock, Navigation, Cpu, ArrowUpRight } from "lucide-react";
import { usePortfolio } from "../hooks/usePortfolio";
import { techContainer, techItem } from "../utils/tech-animations";

const Experience = () => {
  const { data } = usePortfolio();
  if (!data) return null;

  return (
    <section
      id="experience"
      className="py-24 px-4 max-w-5xl mx-auto relative overflow-hidden"
    >
      <motion.div
        variants={techContainer}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-100px" }}
      >
        <motion.div
          variants={techItem}
          className="flex items-center gap-4 mb-16"
        >
          <div className="h-px bg-primary/30 flex-1" />
          <h2 className="text-2xl md:text-4xl font-display font-medium tracking-[0.2em] uppercase text-foreground">
            {">"} {data.personalInfo.sectionTitles.experience}
          </h2>
          <div className="h-px bg-primary/30 flex-1" />
        </motion.div>

        <div className="relative border-l border-border ml-4 space-y-12">
          {data.experience.map((exp) => (
            <motion.div
              key={exp.id}
              variants={techItem}
              className="relative pl-8 md:pl-12 group"
            >
              <div className="absolute -left-[5px] top-6 w-[9px] h-[9px] bg-background border border-primary/50 rounded-full group-hover:bg-primary transition-colors z-10 shadow-[0_0_10px_rgba(59,130,246,0.2)]" />

              <div className="relative rounded-xl border border-white/10 dark:border-white/5 bg-card/30 backdrop-blur-md p-8 hover:-translate-y-1 hover:border-primary/30 hover:shadow-[0_15px_30px_rgba(59,130,246,0.06)] transition-all duration-500 ease-out">
                <div className="absolute top-0 right-0 p-2 opacity-5">
                  <Cpu size={64} strokeWidth={1.2} className="text-foreground" />
                </div>

                <div className="relative z-10">
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-6">
                    <div>
                      <h3 className="text-xl font-mono font-bold text-foreground mb-1 group-hover:text-primary transition-colors">
                        {exp.title}
                      </h3>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground font-mono">
                        <span className="text-primary">@</span>
                        <span>{exp.company}</span>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1 text-[10px] font-mono text-muted-foreground uppercase tracking-wider">
                      <div className="flex items-center gap-1.5 bg-muted/50 px-2 py-1 rounded-sm border border-border">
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
