import { useState, useMemo, memo, forwardRef } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import { ArrowUpRight, Code2, FolderOpen, ChevronDown, Search, X, Workflow } from "lucide-react";
import { usePortfolio } from "../hooks/usePortfolio";
import type { ProjectItem } from "../utils/portfolioIndex";
import defaultData from "../data/data";
import ProjectSkeleton from "./ui/ProjectSkeleton";
import ProjectDetailDrawer from "./ProjectDetailDrawer";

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
const ProjectCard = memo(
  forwardRef<
    HTMLDivElement,
    {
      project: ProjectItem;
      isFeatured: boolean;
      selectedTag?: string | null;
      onTagClick?: (tag: string) => void;
      onDeepDive?: (project: ProjectItem) => void;
    }
  >(({ project, isFeatured, selectedTag, onTagClick, onDeepDive }, ref) => {
    return (
      <motion.div
        ref={ref}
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
          <button
            type="button"
            onClick={() => onDeepDive?.(project)}
            className="text-left group/title flex items-center justify-between w-full mb-2 cursor-pointer focus:outline-none"
          >
            <h3 className="font-display text-lg font-bold text-foreground group-hover/title:text-primary transition-colors duration-300">
              {project.name}
            </h3>
            <span className="text-[10px] font-mono uppercase tracking-widest px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20 opacity-0 group-hover:opacity-100 transition-opacity hidden sm:inline-block">
              Specs
            </span>
          </button>
          <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">
            {project.description}
          </p>
        </div>

        {/* Tech tags */}
        <div className="flex flex-wrap gap-1.5 mt-4">
          {project.technologies.map((tech) => {
            const isSelected = selectedTag?.toLowerCase() === tech.toLowerCase();
            return (
              <button
                type="button"
                key={tech}
                onClick={(e) => {
                  e.stopPropagation();
                  onTagClick?.(tech);
                }}
                className={`text-[10px] font-mono px-2.5 py-1 rounded-full border transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? "bg-primary text-primary-foreground border-primary shadow-sm"
                    : "border-border bg-muted text-muted-foreground hover:border-primary/40 hover:text-foreground"
                }`}
                title={`Filter by ${tech}`}
              >
                {tech}
              </button>
            );
          })}
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap gap-2 mt-5 pt-4 border-t border-border">
          {/* Deep Dive Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDeepDive?.(project);
            }}
            className="group/deep btn-ghost flex-1 min-h-10 px-3 py-2 text-[11px] font-mono uppercase tracking-[0.1em] border border-primary/30 hover:border-primary/60 bg-primary/5 hover:bg-primary/15 text-primary"
            aria-label={`View ${project.name} architecture deep-dive`}
          >
            <span>Deep Dive</span>
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary/15 transition-transform duration-300 group-hover/deep:scale-110">
              <Workflow size={11} className="text-primary" />
            </span>
          </button>

          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="group/btn flex-1 btn-ghost min-h-10 px-3 py-2 text-[11px] font-mono uppercase tracking-[0.1em]"
            >
              <span>Live</span>
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary/10 transition-transform duration-300 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5">
                <ArrowUpRight size={12} className="text-primary" />
              </span>
            </a>
          )}
          {project.codeUrl && (
            <a
              href={project.codeUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="group/code flex-1 btn-ghost min-h-10 px-3 py-2 text-[11px] font-mono uppercase tracking-[0.1em]"
            >
              <span>Code</span>
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-muted transition-transform duration-300 group-hover/code:translate-x-0.5 group-hover/code:-translate-y-0.5">
                <Code2 size={12} />
              </span>
            </a>
          )}
        </div>
      </div>
    </motion.div>
  );
}));

ProjectCard.displayName = "ProjectCard";

const Projects = () => {
  const { data, isLoading } = usePortfolio();
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [selectedProjectForDrawer, setSelectedProjectForDrawer] = useState<ProjectItem | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const handleOpenDrawer = (project: ProjectItem) => {
    setSelectedProjectForDrawer(project);
    setIsDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setIsDrawerOpen(false);
  };

  const allProjects = useMemo(() => {
    return (data?.projects || defaultData.projects) as ProjectItem[];
  }, [data?.projects]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const p of allProjects) {
      if (p.category) set.add(p.category);
    }
    return ["All", ...Array.from(set)];
  }, [allProjects]);

  // Extract popular tags sorted by frequency
  const popularTags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of allProjects) {
      for (const t of p.technologies || []) {
        counts.set(t, (counts.get(t) || 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([t]) => t);
  }, [allProjects]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return allProjects.filter((p) => {
      // Filter by category if selected
      if (activeCategory !== "All" && p.category !== activeCategory) {
        return false;
      }
      // Filter by tag if selected
      if (
        selectedTag &&
        !p.technologies.some((t) => t.toLowerCase() === selectedTag.toLowerCase())
      ) {
        return false;
      }
      // Filter by search query if typed
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.technologies.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [allProjects, activeCategory, searchQuery, selectedTag]);

  const visibleProjects = useMemo(() => {
    return filtered.slice(0, visibleCount);
  }, [filtered, visibleCount]);

  const hasMore = visibleCount < filtered.length;

  const handleCategoryChange = (cat: string) => {
    setActiveCategory(cat);
    setVisibleCount(PAGE_SIZE);
  };

  const handleTagToggle = (tag: string) => {
    setSelectedTag((prev) => (prev?.toLowerCase() === tag.toLowerCase() ? null : tag));
    setVisibleCount(PAGE_SIZE);
  };

  const handleResetFilters = () => {
    setActiveCategory("All");
    setSearchQuery("");
    setSelectedTag(null);
    setVisibleCount(PAGE_SIZE);
  };

  const handleShowMore = () => {
    setVisibleCount((prev) => prev + PAGE_SIZE);
  };

  if (!data && !isLoading) return null;

  const hasActiveFilters = searchQuery !== "" || selectedTag !== null || activeCategory !== "All";

  return (
    <section id="projects" className="section-pad">
      <motion.div
        variants={container}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-80px" }}
      >
        {/* Header */}
        <motion.div variants={fadeUp} className="mb-8 sm:mb-12">
          <span className="section-eyebrow">
            <FolderOpen size={10} className="text-primary" />
            Projects
          </span>
          <h2 className="section-title">What I've built.</h2>
          <div className="section-rule" />
        </motion.div>

        {/* Filter controls */}
        <motion.div variants={fadeUp} className="space-y-4 mb-10 sm:mb-12">
          {/* Category filter */}
          <div className="flex flex-wrap gap-2 no-scrollbar">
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
          </div>

          {/* Search bar & filter status */}
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between pt-1">
            <div className="relative flex-1 max-w-md">
              <Search
                size={14}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                placeholder="Search by keyword, tool, or description..."
                className="w-full pl-9 pr-8 py-2 text-xs font-mono rounded-full border border-border bg-card text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-primary/50 transition-colors"
                aria-label="Search projects"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-0.5 rounded-full"
                  aria-label="Clear search query"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            {/* Active filter badges & reset */}
            {hasActiveFilters && (
              <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto text-xs">
                {selectedTag && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono bg-primary/15 text-primary border border-primary/30">
                    <span>Tag: {selectedTag}</span>
                    <button
                      type="button"
                      onClick={() => setSelectedTag(null)}
                      className="hover:opacity-75"
                      aria-label="Clear tag filter"
                    >
                      <X size={11} />
                    </button>
                  </span>
                )}
                <span className="text-[11px] font-mono text-muted-foreground">
                  {filtered.length} found
                </span>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="text-[10px] font-mono text-primary underline-offset-4 hover:underline"
                >
                  Reset
                </button>
              </div>
            )}
          </div>

          {/* Popular Technology Tags quick-filter */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider mr-1">
              Filter by tag:
            </span>
            {popularTags.map((tag) => {
              const isSelected = selectedTag?.toLowerCase() === tag.toLowerCase();
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => handleTagToggle(tag)}
                  className={`text-[10px] font-mono px-2.5 py-1 rounded-full border transition-all duration-200 ${
                    isSelected
                      ? "bg-primary text-primary-foreground border-primary shadow-sm"
                      : "border-border bg-card/60 text-muted-foreground hover:border-primary/40 hover:text-foreground"
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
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
                <p className="font-display text-xl font-semibold text-foreground">
                  No matching projects found
                </p>
                <p className="text-xs text-muted-foreground mt-2 max-w-sm mx-auto">
                  Try adjusting your search query or clear the selected tags.
                </p>
                <button
                  onClick={handleResetFilters}
                  className="btn-ghost mt-6 px-6 py-2.5 text-xs font-mono"
                >
                  Reset all filters
                </button>
              </div>
            )}
            <AnimatePresence mode="popLayout">
              {visibleProjects.map((project, idx) => {
                const isFeatured = idx === 0 && activeCategory === "All" && !searchQuery && !selectedTag;
                return (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    isFeatured={isFeatured}
                    selectedTag={selectedTag}
                    onTagClick={handleTagToggle}
                    onDeepDive={handleOpenDrawer}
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

      {/* Interactive Project Architecture Deep-Dive Drawer */}
      <ProjectDetailDrawer
        project={selectedProjectForDrawer}
        isOpen={isDrawerOpen}
        onClose={handleCloseDrawer}
      />
    </section>
  );
};

export default memo(Projects);
