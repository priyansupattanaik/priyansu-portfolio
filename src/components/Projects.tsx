import { useState, useMemo, memo } from "react";
import { ArrowUpRight, Code2, Workflow } from "lucide-react";
import { usePortfolio } from "../hooks/usePortfolio";
import type { ProjectItem } from "../utils/portfolioIndex";
import defaultData from "../data/data";
import ProjectDetailDrawer from "./ProjectDetailDrawer";
import { ToranaArchMotif } from "./IndiaMotifs";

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
        <div className="mb-12 sm:mb-16">
          <span className="section-eyebrow">
            <ToranaArchMotif size={14} className="w-3.5 h-3.5 text-saffron-600" />
            <span>Engineering Work</span>
          </span>
          <h2 className="section-title">Selected Production Systems.</h2>
          <div className="section-rule" />
        </div>

        {/* 1 Featured Project: Sarvam product card style with soft blue↔orange glow wash */}
        {featured && (
          <div className="mb-14 sm:mb-20 rounded-3xl border border-stone-200/90 bg-white overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300">
            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Media Container with soft gradient backdrop */}
              <div className="lg:col-span-7 relative aspect-[16/10] lg:aspect-auto bg-[#F5F5F5] border-b lg:border-b-0 lg:border-r border-stone-200 overflow-hidden flex items-center justify-center">
                {/* Soft product wash behind screenshot */}
                <div
                  className="absolute inset-0 pointer-events-none opacity-40"
                  style={{
                    background:
                      "radial-gradient(circle at 30% 40%, rgba(233, 108, 47, 0.25) 0%, rgba(106, 136, 226, 0.25) 55%, transparent 80%)",
                  }}
                  aria-hidden="true"
                />

                {featured.image ? (
                  <img
                    src={featured.image}
                    alt={featured.name}
                    width={900}
                    height={560}
                    loading="lazy"
                    decoding="async"
                    className="relative z-10 w-full h-full object-cover transition-transform duration-500 hover:scale-102"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-stone-300 font-display text-6xl">
                    01
                  </div>
                )}
              </div>

              {/* Details Column */}
              <div className="lg:col-span-5 p-8 sm:p-10 flex flex-col justify-between bg-white">
                <div>
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-medium text-saffron-800 bg-saffron-50 border border-saffron-200">
                      Featured · {featured.category}
                    </span>
                    <span className="text-xs font-mono text-[#767676]">01 / {projects.length}</span>
                  </div>

                  <h3 className="font-display text-2xl sm:text-3xl font-normal text-[#1F1F1F] tracking-tight mb-4">
                    {featured.name}
                  </h3>

                  <p className="text-sm sm:text-base text-[#4A4A4A] font-normal leading-relaxed mb-6">
                    {featured.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5 mb-8">
                    {featured.technologies.map((t) => (
                      <span
                        key={t}
                        className="px-2.5 py-0.5 rounded-md text-xs font-mono bg-[#F5F5F5] text-[#4A4A4A] border border-stone-200/60"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Actions row */}
                <div className="flex flex-wrap items-center gap-3 pt-6 border-t border-stone-200/80">
                  <button
                    type="button"
                    onClick={() => handleOpenDrawer(featured)}
                    className="btn-sarvam-primary text-xs px-4 py-2"
                    aria-label={`View ${featured.name} architecture deep-dive`}
                  >
                    <Workflow size={13} />
                    <span>Deep Dive</span>
                  </button>

                  {featured.liveUrl && (
                    <a
                      href={featured.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-sarvam-secondary text-xs px-3.5 py-2"
                    >
                      <span>Live Site</span>
                      <ArrowUpRight size={13} className="text-saffron-600" />
                    </a>
                  )}

                  {featured.codeUrl && (
                    <a
                      href={featured.codeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-sarvam-secondary text-xs px-3.5 py-2 text-[#4A4A4A]"
                    >
                      <Code2 size={13} />
                      <span>Code</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Calm Sarvam 2-Column Product Cards Grid (NO search, NO category tabs, NO filter chips) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {restProjects.map((project, idx) => (
            <div
              key={project.id}
              className="card-sarvam p-7 sm:p-8 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-4 mb-4">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-saffron-700 font-medium">
                    {project.category}
                  </span>
                  <span className="text-xs font-mono text-[#767676]">
                    {String(idx + 2).padStart(2, "0")}
                  </span>
                </div>

                {project.image && (
                  <div className="mb-6 aspect-[16/9] rounded-xl overflow-hidden border border-stone-200 bg-[#F5F5F5] relative group">
                    <img
                      src={project.image}
                      alt={project.name}
                      width={600}
                      height={340}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-103"
                    />
                  </div>
                )}

                <h3 className="font-display text-xl sm:text-2xl font-normal text-[#1F1F1F] tracking-tight mb-2">
                  {project.name}
                </h3>

                <p className="text-sm text-[#4A4A4A] font-normal leading-relaxed mb-6 line-clamp-3">
                  {project.description.length > 130
                    ? `${project.description.slice(0, 120).trim()}…`
                    : project.description}
                </p>

                <div className="flex flex-wrap gap-1.5 mb-8">
                  {project.technologies.map((t) => (
                    <span
                      key={t}
                      className="px-2 py-0.5 rounded text-[11px] font-mono bg-[#F5F5F5] text-[#555] border border-stone-200/50"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              {/* Card actions */}
              <div className="flex items-center gap-3 pt-4 border-t border-stone-200/80">
                <button
                  type="button"
                  onClick={() => handleOpenDrawer(project)}
                  className="inline-flex items-center gap-1.5 text-xs font-mono font-medium text-saffron-700 hover:text-saffron-900 transition-colors"
                  aria-label={`View ${project.name} architecture deep-dive`}
                >
                  <Workflow size={13} className="text-saffron-600" />
                  <span>Deep Dive</span>
                </button>

                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-mono text-[#4A4A4A] hover:text-[#1F1F1F] transition-colors ml-auto"
                  >
                    <span>Live</span>
                    <ArrowUpRight size={13} className="text-saffron-600" />
                  </a>
                )}

                {project.codeUrl && (
                  <a
                    href={project.codeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-mono text-[#4A4A4A] hover:text-[#1F1F1F] transition-colors"
                  >
                    <span>Code</span>
                    <Code2 size={13} />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Project Architecture Deep-Dive Drawer with Light Theme */}
      <ProjectDetailDrawer
        project={selectedProjectForDrawer}
        isOpen={isDrawerOpen}
        onClose={handleCloseDrawer}
      />
    </section>
  );
};

export default memo(Projects);
