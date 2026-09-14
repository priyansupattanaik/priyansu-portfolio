import { useState, useMemo, memo } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import { ArrowUpRight, Code2, FolderOpen, ChevronDown } from "lucide-react";
import { usePortfolio } from "../hooks/usePortfolio";
import { portfolioIndex, type ProjectItem } from "../utils/portfolioIndex";
import ProjectSkeleton from "./ui/ProjectSkeleton";

const EASE: [number, number, number, number] = [0.32, 0.72, 0, 1];

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24, filter: "blur(6px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.7, ease: EASE } },
};

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};

const PAGE_SIZE = 6;

// Memoized Project Card to avoid unnecessary re-renders
const ProjectCard = memo(({ project, isFeatured }: { project: ProjectItem; isFeatured: boolean }) => {
  return (
    <motion.div
      layout
      key={project.id}
      initial={{ opacity: 0, y: 24, filter: "blur(8px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      exit={{ opacity: 0, y: -12, filter: "blur(4px)" }}
      transition={{ duration: 0.45, ease: EASE }}
      className={`group relative flex flex-col card-dark overflow-hidden ${
        isFeatured ? "md:col-span-2" : ""
      }`}
    >
      {/* Image with explicit aspect ratio & async decoding */}
      <div className={`relative overflow-hidden border-b border-border ${isFeatured ? "aspect-[16/7]" : "aspect-video"}`}>
        {project.image ? (
          <img
            src={project.image}
            alt={project.name}
            width={800}
            height={450}
            decoding="async"
            className="h-full w-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/15 to-primary/5">
            <span className="font-display text-5xl font-black text-primary/30">
              {project.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
            </span>
          </div>
        )}
        {/* Gold wash */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/0 to-primary/0 group-hover:from-primary/10 transition-all duration-500 pointer-events-none" />
        {/* Category chip */}
        <span className="absolute top-3 right-3 bg-black/60 backdrop-blur-sm text-[9px] font-mono px-2.5 py-1 rounded-md text-white/70 uppercase tracking-widest border border-white/10">
          {project.category}
        </span>
      </div>

      {/* Body */}
      <div className="flex flex-col flex-grow p-5 sm:p-6">
        <div className="flex-grow">
          <h3 className="font-display text-lg font-bold text-foreground mb-2 group-hover:text-primary transition-colors duration-300">
            {project.name}
          </h3>
          <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">
            {project.description}
          </p>
        </div>

        {/* Tech tags */}
        <div className="flex flex-wrap gap-1.5 mt-4">
          {project.technologies.slice(0, 4).map((tech) => (
            <span
              key={tech}
              className="text-[10px] font-mono px-2.5 py-1 rounded-full border border-border bg-muted text-muted-foreground"
            >
              {tech}
            </span>
          ))}
        </div>

        {/* Action buttons */}
        <div className="flex gap-2 mt-5 pt-4 border-t border-border">
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group/btn flex-1 btn-ghost min-h-10 px-4 py-2 text-[11px] font-mono uppercase tracking-[0.1em]"
            >
              <span>Live</span>
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 transition-transform duration-300 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5">
                <ArrowUpRight size={12} className="text-primary" />
              </span>
            </a>
          )}
          {project.codeUrl && (
            <a
              href={project.codeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group/code flex-1 btn-ghost min-h-10 px-4 py-2 text-[11px] font-mono uppercase tracking-[0.1em]"
            >
              <span>Code</span>
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-muted transition-transform duration-300 group-hover/code:translate-x-0.5 group-hover/code:-translate-y-0.5">
                <Code2 size={12} />
              </span>
            </a>
          )}
        </div>
      </div>
    </motion.div>
  );
});

ProjectCard.displayName = "ProjectCard";

const Projects = () => {
  const { data, isLoading } = usePortfolio();
  const [activeCategory, setActiveCategory] = useState("All");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const categories = useMemo(() => portfolioIndex.getCategories(), []);

  const filtered = useMemo(() => {
    return portfolioIndex.getByCategory(activeCategory);
  }, [activeCategory]);

  const visibleProjects = useMemo(() => {
    return filtered.slice(0, visibleCount);
  }, [filtered, visibleCount]);

  const hasMore = visibleCount < filtered.length;

  const handleCategoryChange = (cat: string) => {
    setActiveCategory(cat);
    setVisibleCount(PAGE_SIZE);
  };

  const handleShowMore = () => {
    setVisibleCount((prev) => prev + PAGE_SIZE);
  };

  if (!data && !isLoading) return null;

  return (
    <section id="projects" className="section-pad">
      <motion.div
        variants={container}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-80px" }}
      >
        {/* Header */}
        <motion.div variants={fadeUp} className="mb-10 sm:mb-14">
          <span className="section-eyebrow">
            <FolderOpen size={10} className="text-primary" />
            Projects
          </span>
          <h2 className="section-title">What I've built.</h2>
          <div className="section-rule" />
        </motion.div>

        {/* Category filter */}
        <motion.div variants={fadeUp} className="flex flex-wrap gap-2 mb-10 sm:mb-14 no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => handleCategoryChange(cat)}
              className={`px-4 py-2 rounded-full text-[11px] font-mono uppercase tracking-[0.12em] transition-all duration-250 ${
                activeCategory === cat
                  ? "bg-primary text-primary-foreground shadow-[0_4px_16px_hsl(var(--primary)/0.35)]"
                  : "border border-border bg-card text-muted-foreground hover:text-foreground hover:border-primary/30"
              }`}
            >
              {cat}
            </button>
          ))}
        </motion.div>

        {/* Bento grid or Skeleton loading */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            <ProjectSkeleton isFeatured={true} />
            <ProjectSkeleton />
            <ProjectSkeleton />
            <ProjectSkeleton />
          </div>
        ) : (
          <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {filtered.length === 0 && (
              <div className="card-dark p-10 text-center md:col-span-2 lg:col-span-3">
                <p className="font-display text-xl font-semibold text-foreground">No projects here yet</p>
                <button
                  onClick={() => handleCategoryChange("All")}
                  className="btn-ghost mt-6 px-6 py-2.5 text-xs"
                >
                  Show all
                </button>
              </div>
            )}
            <AnimatePresence mode="popLayout">
              {visibleProjects.map((project, idx) => {
                const isFeatured = idx === 0 && activeCategory === "All";
                return (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    isFeatured={isFeatured}
                  />
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}

        {/* Progressive Pagination ("Show more") */}
        {hasMore && !isLoading && (
          <motion.div variants={fadeUp} className="mt-12 flex justify-center">
            <button
              onClick={handleShowMore}
              className="btn-ghost group inline-flex items-center gap-2 px-8 py-3 rounded-full text-xs font-mono uppercase tracking-[0.15em] border border-border hover:border-primary/40 bg-card hover:bg-muted transition-all duration-300"
            >
              <span>Show More ({filtered.length - visibleCount} remaining)</span>
              <ChevronDown size={14} className="text-primary group-hover:translate-y-0.5 transition-transform" />
            </button>
          </motion.div>
        )}
      </motion.div>
    </section>
  );
};

export default memo(Projects);
