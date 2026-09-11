import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Braces, ArrowUpRight } from "lucide-react";
import { usePortfolio } from "../hooks/usePortfolio";
import { techContainer, techItem } from "../utils/tech-animations";
import ProgressiveImage from "./ui/ProgressiveImage";
import SectionHeader from "./ui/SectionHeader";

const Projects = () => {
  const { data } = usePortfolio();
  const [activeCategory, setActiveCategory] = useState("All");

  if (!data) return null;

  const categories = ["All", ...new Set(data.projects.map((p) => p.category))];
  const filteredProjects =
    activeCategory === "All"
      ? data.projects
      : data.projects.filter((p) => p.category === activeCategory);

  return (
    <section id="projects" className="section-pad">
      <motion.div
        variants={techContainer}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-100px" }}
      >
        <SectionHeader title={data.personalInfo.sectionTitles.projects} />

        <motion.div
          variants={techItem}
          className="flex gap-2 mb-8 sm:mb-10 overflow-x-auto no-scrollbar pb-1 sm:flex-wrap sm:overflow-visible"
        >
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              aria-pressed={activeCategory === cat}
              className={`shrink-0 flex items-center justify-center min-h-11 px-5 rounded-full font-mono text-xs uppercase tracking-wider border transition-all duration-glass ease-glass cursor-pointer active:scale-[0.98] ${
                activeCategory === cat
                  ? "glass-btn-ghost border-primary/30"
                  : "glass-badge text-glass-secondary hover:border-primary/30 hover:text-foreground"
              }`}
            >
              {cat}
            </button>
          ))}
        </motion.div>

        <motion.div
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project) => (
              <motion.div
                layout
                key={project.id}
                variants={techItem}
                initial="hidden"
                animate="show"
                exit="hidden"
                transition={{ duration: 0.3, ease: "easeInOut" }}
                // FIX: Added 'relative z-10' to ensure the card establishes a proper stacking context
                className="group glass-card-interactive overflow-hidden flex flex-col relative z-10"
              >
                <div className="aspect-video relative overflow-hidden border-b border-border">
                  {/* Background overlay */}
                  <div className="absolute inset-0 bg-primary/5 mix-blend-overlay z-10 pointer-events-none" />

                  <ProgressiveImage
                    src={project.image}
                    alt={project.name}
                    containerClassName="w-full h-full"
                    className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500"
                    loading="lazy"
                  />

                  <div className="absolute top-2 right-2 z-20">
                    <span className="glass-badge text-[10px] font-mono px-2 py-1 text-glass-secondary uppercase">
                      v1.0.0
                    </span>
                  </div>
                </div>

                <div className="p-4 sm:p-6 flex flex-col flex-grow relative">
                  <div className="mb-4">
                    <h3 className="text-lg font-mono font-bold text-foreground mb-2 group-hover:text-primary transition-colors">
                      {project.name}
                    </h3>
                    <p className="text-sm text-muted-foreground line-clamp-3 font-light leading-relaxed">
                      {project.description}
                    </p>
                  </div>
                  <div className="mt-auto space-y-4">
                    <div className="flex flex-wrap gap-1.5">
                      {project.technologies.slice(0, 3).map((tech) => (
                        <span
                          key={tech}
                          className="text-[10px] font-mono px-2 py-1 rounded-full glass-badge text-glass-secondary"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                    {/* FIX: Added 'relative z-20' to the button container to sit above any card animations */}
                    <div className="flex flex-col sm:flex-row gap-2 pt-4 border-t border-white/10 relative z-20">
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 glass-btn-ghost min-h-11 text-xs font-mono uppercase cursor-pointer relative z-30"
                        >
                          <ArrowUpRight size={14} strokeWidth={1.5} /> Live Preview
                        </a>
                      )}
                      {"codeUrl" in project &&
                        typeof project.codeUrl === "string" &&
                        project.codeUrl && (
                        <a
                          href={project.codeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 glass-btn-secondary min-h-11 text-xs font-mono text-glass-secondary uppercase cursor-pointer relative z-30"
                        >
                          <Braces size={14} strokeWidth={1.5} /> Source
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </section>
  );
};

export default Projects;
