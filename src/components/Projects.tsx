import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Braces, ArrowUpRight } from "lucide-react";
import { usePortfolio } from "../hooks/usePortfolio";
import { techContainer, techItem } from "../utils/tech-animations";
import ProgressiveImage from "./ui/ProgressiveImage";
import SectionHeader from "./ui/SectionHeader";
import Tilt3DCard from "./ui/Tilt3DCard";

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

        {/* Category Filters */}
        <motion.div
          variants={techItem}
          className="flex flex-wrap gap-2 mb-8 sm:mb-12 overflow-x-auto pb-2 no-scrollbar"
        >
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`px-4 py-2 rounded-full text-xs font-mono transition-all duration-glass ease-glass ${
                activeCategory === category
                  ? "bg-primary text-primary-foreground shadow-sm scale-105"
                  : "glass-btn-secondary text-muted-foreground hover:text-foreground"
              }`}
            >
              {category}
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
                className="relative z-10 h-full"
              >
                <Tilt3DCard maxTilt={5} scale={1.01} className="h-full">
                  <div className="group glass-card-interactive overflow-hidden flex flex-col h-full relative z-10 depth-bevel transition-all duration-300 hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.18)] dark:hover:shadow-[0_20px_50px_-15px_rgba(0,0,0,0.7)] [transform-style:preserve-3d]">
                    {/* 3D top specular highlight line */}
                    <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-primary/35 to-transparent pointer-events-none z-30 opacity-70 group-hover:opacity-100 transition-opacity" />

                    <div
                      style={{ transform: "translateZ(14px)" }}
                      className="aspect-video relative overflow-hidden border-b border-border [transform-style:preserve-3d]"
                    >
                      {/* Background overlay */}
                      <div className="absolute inset-0 bg-primary/5 mix-blend-overlay z-10 pointer-events-none" />

                      {project.image ? (
                        <ProgressiveImage
                          src={project.image}
                          alt={project.name}
                          containerClassName="w-full h-full"
                          className="w-full h-full object-cover opacity-85 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500"
                          loading="lazy"
                        />
                      ) : (
                        <div
                          role="img"
                          aria-label={project.name}
                          className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 via-primary/5 to-transparent"
                        >
                          <span className="text-4xl font-display font-bold tracking-tight text-primary/50">
                            {project.name
                              .split(" ")
                              .map((w) => w.charAt(0))
                              .slice(0, 2)
                              .join("")}
                          </span>
                        </div>
                      )}

                      <div
                        style={{ transform: "translateZ(24px)" }}
                        className="absolute top-2 right-2 z-20"
                      >
                        <span className="glass-badge text-[10px] font-mono px-2 py-1 text-glass-secondary uppercase shadow-sm">
                          v1.0.0
                        </span>
                      </div>
                    </div>

                    <div
                      style={{ transform: "translateZ(18px)" }}
                      className="p-4 sm:p-6 flex flex-col flex-grow relative [transform-style:preserve-3d]"
                    >
                      <div className="mb-4">
                        <h3 className="text-lg font-mono font-bold text-foreground mb-2 group-hover:text-primary transition-colors">
                          {project.name}
                        </h3>
                        <p className="text-sm text-muted-foreground line-clamp-3 font-light leading-relaxed">
                          {project.description}
                        </p>
                      </div>
                      <div className="mt-auto space-y-4">
                        <div
                          style={{ transform: "translateZ(20px)" }}
                          className="flex flex-wrap gap-1.5"
                        >
                          {project.technologies.slice(0, 3).map((tech) => (
                            <span
                              key={tech}
                              className="text-[10px] font-mono px-2 py-1 rounded-full glass-badge text-glass-secondary"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                        <div
                          style={{ transform: "translateZ(24px)" }}
                          className="flex flex-col sm:flex-row gap-2 pt-4 border-t border-white/10 relative z-20"
                        >
                          {project.liveUrl && (
                            <a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex-1 glass-btn-ghost min-h-11 text-xs font-mono uppercase cursor-pointer relative z-30 shadow-sm"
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
                              className="flex-1 glass-btn-secondary min-h-11 text-xs font-mono text-glass-secondary uppercase cursor-pointer relative z-30 shadow-sm"
                            >
                              <Braces size={14} strokeWidth={1.5} /> Source
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </Tilt3DCard>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </section>
  );
};

export default Projects;
