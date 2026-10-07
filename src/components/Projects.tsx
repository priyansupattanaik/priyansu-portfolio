import { useState, useMemo, memo } from "react";
import { ArrowUpRight, Code2, Workflow } from "lucide-react";
import { usePortfolio } from "../hooks/usePortfolio";
import type { ProjectItem } from "../utils/portfolioIndex";
import defaultData from "../data/data";
import ProjectDetailDrawer from "./ProjectDetailDrawer";

const Projects = () => {
  const { data } = usePortfolio();
  const [selectedProjectForDrawer, setSelectedProjectForDrawer] = useState<ProjectItem | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const projects = useMemo(() => {
    return (data?.projects || defaultData.projects) as ProjectItem[];
  }, [data?.projects]);

  if (!projects.length) return null;

  const featured = projects[0];
  const restProjects = projects.slice(1);

  const handleOpenDrawer = (project: ProjectItem) => {
    setSelectedProjectForDrawer(project);
    setIsDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setIsDrawerOpen(false);
  };

  return (
    <section id="projects" className="section-pad w-full">
      <div className="w-full">
        {/* Editorial Section Header */}
        <div className="mb-14 sm:mb-20">
          <span className="section-eyebrow">Work</span>
          <h2 className="section-title">Selected Systems.</h2>
          <div className="section-rule" />
        </div>

        {/* 1 Featured Project: calm editorial presentation */}
        {featured && (
          <div className="mb-16 sm:mb-24 border border-white/[0.08] rounded-2xl bg-[#0A0A0B] overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1fr]">
              {/* Media */}
              <div className="relative aspect-[16/10] lg:aspect-auto bg-black border-b lg:border-b-0 lg:border-r border-white/[0.08] overflow-hidden">
                {featured.image ? (
                  <img
                    src={featured.image}
                    alt={featured.name}
                    width={900}
                    height={560}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover opacity-90"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-white/10 font-display text-6xl">
                    01
                  </div>
                )}
              </div>

              {/* Details */}
              <div className="p-8 sm:p-12 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#0A84FF]">
                      Featured · {featured.category}
                    </span>
                    <span className="text-xs font-mono text-[#6E6E73]">01</span>
                  </div>

                  <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#F5F5F7] tracking-tight mb-4">
                    {featured.name}
                  </h3>

                  <p className="text-sm sm:text-base text-[#A1A1A6] font-normal leading-relaxed mb-6">
                    {featured.description}
                  </p>

                  <div className="text-xs font-mono text-[#6E6E73] mb-8">
                    {featured.technologies.join(" · ")}
                  </div>
                </div>

                {/* Calm actions */}
                <div className="flex flex-wrap items-center gap-4 pt-6 border-t border-white/[0.08]">
                  <button
                    type="button"
                    onClick={() => handleOpenDrawer(featured)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-mono bg-white/[0.04] hover:bg-white/[0.08] text-[#F5F5F7] border border-white/[0.08] transition-colors"
                    aria-label={`View ${featured.name} architecture deep-dive`}
                  >
                    <Workflow size={13} className="text-[#0A84FF]" />
                    <span>Deep Dive</span>
                  </button>

                  {featured.liveUrl && (
                    <a
                      href={featured.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-mono text-[#A1A1A6] hover:text-white transition-colors"
                    >
                      <span>Live</span>
                      <ArrowUpRight size={13} className="text-[#0A84FF]" />
                    </a>
                  )}

                  {featured.codeUrl && (
                    <a
                      href={featured.codeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-mono text-[#A1A1A6] hover:text-white transition-colors"
                    >
                      <span>Code</span>
                      <Code2 size={13} />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Calm 2-Column Rows for remaining projects */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-white/[0.08] border border-white/[0.08] rounded-2xl overflow-hidden">
          {restProjects.map((project, idx) => (
            <div
              key={project.id}
              className="bg-black p-8 sm:p-10 flex flex-col justify-between hover:bg-[#0A0A0B] transition-colors"
            >
              <div>
                <div className="flex items-center justify-between gap-4 mb-4">
                  <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#6E6E73]">
                    {project.category}
                  </span>
                  <span className="text-xs font-mono text-[#6E6E73]">
                    {String(idx + 2).padStart(2, "0")}
                  </span>
                </div>

                {project.image && (
                  <div className="mb-6 aspect-[16/9] rounded-lg overflow-hidden border border-white/[0.06] bg-[#0A0A0B]">
                    <img
                      src={project.image}
                      alt={project.name}
                      width={600}
                      height={340}
                      loading="lazy"
                      className="w-full h-full object-cover opacity-80"
                    />
                  </div>
                )}

                <h3 className="font-display text-lg sm:text-xl font-semibold text-[#F5F5F7] tracking-tight mb-2">
                  {project.name}
                </h3>

                <p className="text-xs sm:text-sm text-[#A1A1A6] font-normal leading-relaxed mb-6 line-clamp-3">
                  {project.description}
                </p>

                <div className="text-[11px] font-mono text-[#6E6E73] mb-8">
                  {project.technologies.join(" · ")}
                </div>
              </div>

              {/* Project row actions */}
              <div className="flex items-center gap-4 pt-4 border-t border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => handleOpenDrawer(project)}
                  className="inline-flex items-center gap-1.5 text-xs font-mono text-[#F5F5F7] hover:text-[#0A84FF] transition-colors"
                  aria-label={`View ${project.name} architecture deep-dive`}
                >
                  <Workflow size={12} className="text-[#0A84FF]" />
                  <span>Deep Dive</span>
                </button>

                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-mono text-[#A1A1A6] hover:text-white transition-colors"
                  >
                    <span>Live</span>
                    <ArrowUpRight size={12} className="text-[#0A84FF]" />
                  </a>
                )}

                {project.codeUrl && (
                  <a
                    href={project.codeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-mono text-[#A1A1A6] hover:text-white transition-colors"
                  >
                    <span>Code</span>
                    <Code2 size={12} />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Minimal Project Architecture Deep-Dive Drawer */}
      <ProjectDetailDrawer
        project={selectedProjectForDrawer}
        isOpen={isDrawerOpen}
        onClose={handleCloseDrawer}
      />
    </section>
  );
};

export default memo(Projects);
