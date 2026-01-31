import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Code, ExternalLink } from "lucide-react";
import { usePortfolio } from "../hooks/usePortfolio";
import { techContainer, techItem } from "../utils/tech-animations";
import ProgressiveImage from "./ui/ProgressiveImage";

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
    <section id="projects" className="py-24 px-4 max-w-7xl mx-auto">
      <motion.div
        variants={techContainer}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-100px" }}
      >
        <motion.div
          variants={techItem}
          className="flex items-center gap-4 mb-12"
        >
          <div className="h-px bg-primary/30 flex-1" />
          <h2 className="text-3xl md:text-5xl font-bold font-mono tracking-tighter text-primary/80">
            {">"} {data.personalInfo.sectionTitles.projects}
          </h2>
          <div className="h-px bg-primary/30 flex-1" />
        </motion.div>

        <motion.div
          variants={techItem}
          className="flex flex-wrap gap-2 mb-12 justify-center md:justify-start"
        >
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-1.5 rounded-sm font-mono text-xs uppercase tracking-wider border transition-all ${
                activeCategory === cat
                  ? "bg-primary/10 border-primary text-primary"
                  : "bg-transparent border-border text-muted-foreground hover:border-primary/30"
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
                className="group border border-border bg-card/80 rounded-sm overflow-hidden hover:border-primary/40 transition-colors duration-300 flex flex-col relative z-10"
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
                    <span className="bg-background/80 backdrop-blur-md border border-border text-[10px] font-mono px-2 py-1 text-muted-foreground uppercase">
                      v1.0.0
                    </span>
                  </div>
                </div>

                <div className="p-6 flex flex-col flex-grow relative">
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
                          className="text-[10px] font-mono px-2 py-1 rounded-sm bg-secondary/50 border border-border text-muted-foreground"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                    {/* FIX: Added 'relative z-20' to the button container to sit above any card animations */}
                    <div className="flex gap-2 pt-4 border-t border-border relative z-20">
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          // FIX: Added 'cursor-pointer' and 'relative z-30' to guarantee clickability
                          className="flex-1 flex items-center justify-center gap-2 py-2 text-xs font-mono bg-primary/10 border border-primary/20 text-primary hover:bg-primary/20 transition-colors rounded-sm uppercase cursor-pointer relative z-30"
                        >
                          <ExternalLink size={12} /> Live_View
                        </a>
                      )}
                      {project.codeUrl && (
                        <a
                          href={project.codeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          // FIX: Added 'cursor-pointer' and 'relative z-30' here as well
                          className="flex-1 flex items-center justify-center gap-2 py-2 text-xs font-mono bg-secondary border border-border text-muted-foreground hover:bg-secondary/80 transition-colors rounded-sm uppercase cursor-pointer relative z-30"
                        >
                          <Code size={12} /> Source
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
