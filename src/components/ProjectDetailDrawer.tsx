import { useEffect, memo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  ArrowUpRight,
  Code2,
  Cpu,
  Layers,
  Zap,
  CheckCircle2,
  Workflow,
  ArrowRight,
} from "lucide-react";
import type { ProjectItem } from "../utils/portfolioIndex";
import { getArchitectureForProject } from "../data/project-architectures";

const architectureDiagram: Record<string, string> = {
  "Career Copilot": "/architecture/career-copilot.dataflow.html",
  "Vision Guard": "/architecture/vision-guard.dataflow.html",
  "Prompt LAB": "/architecture/prompt-lab.dataflow.html",
  "Aegis Node": "/architecture/aegis-node.dataflow.html",
};

interface ProjectDetailDrawerProps {
  project: ProjectItem | null;
  isOpen: boolean;
  onClose: () => void;
}

type TabKey = "overview" | "architecture" | "challenges" | "metrics";

const ProjectDetailDrawer: React.FC<ProjectDetailDrawerProps> = ({ project, isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<TabKey>("overview");

  // Handle Esc key to close drawer
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Reset active tab to overview whenever drawer opens or project changes
  useEffect(() => {
    if (isOpen) {
      setActiveTab("overview");
    }
  }, [isOpen, project?.id]);

  // Lock body scroll when drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  if (!project) return null;

  const spec = getArchitectureForProject(project);

  const tabs: Array<{ id: TabKey; label: string; icon: React.ReactNode }> = [
    { id: "overview", label: "Overview", icon: <Layers size={13} /> },
    ...(spec.pipelineSteps.length
      ? [{ id: "architecture" as const, label: "Architecture", icon: <Workflow size={13} /> }]
      : []),
    ...(spec.challenges.length
      ? [{ id: "challenges" as const, label: "Decisions", icon: <Cpu size={13} /> }]
      : []),
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex justify-end" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
          {/* Backdrop Blur Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-md transition-opacity"
            aria-hidden="true"
          />

          {/* Right Slide-Over Apple Minimalist Sheet */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 280 }}
            className="relative z-10 w-full max-w-2xl sm:max-w-3xl h-full bg-[#0A0A0B]/95 backdrop-blur-3xl border-l border-white/[0.08] shadow-2xl shadow-black/80 flex flex-col overflow-hidden text-[#F5F5F7]"
          >
            {/* Drawer Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-white/[0.08] bg-[#0A0A0B]/80 backdrop-blur-md">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.04] border border-white/[0.08] text-[#0A84FF]">
                  <Workflow size={18} />
                </span>
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#0A84FF]">
                    System Architecture
                  </span>
                  <h2 id="drawer-title" className="text-xl sm:text-2xl font-display font-semibold text-[#F5F5F7] tracking-tight">
                    {project.name}
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.04] hover:bg-white/[0.08] text-[#A1A1A6] hover:text-white transition-colors"
                aria-label="Close project details drawer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Tab Navigation Pill Bar */}
            <div className="px-6 pt-3 pb-2.5 border-b border-white/[0.08] bg-[#0A0A0B]/40 flex items-center gap-2 overflow-x-auto no-scrollbar">
              {tabs.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-mono uppercase tracking-wider transition-all duration-200 shrink-0 ${
                      isActive
                        ? "text-white font-semibold"
                        : "text-[#A1A1A6] hover:text-[#F5F5F7] hover:bg-white/[0.04]"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="activeDrawerTab"
                        className="absolute inset-0 rounded-full bg-white/[0.1] border border-white/[0.12] -z-10"
                        transition={{ type: "spring", stiffness: 400, damping: 30 }}
                      />
                    )}
                    {tab.icon}
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Drawer Body Scroll Container */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 text-sm leading-relaxed no-scrollbar">
              {/* TAB 1: OVERVIEW */}
              {activeTab === "overview" && (
                <motion.div
                  key="overview"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-6"
                >
                  {/* Hero Image if available */}
                  {project.image && (
                    <div className="relative rounded-2xl overflow-hidden border border-border aspect-[16/8] shadow-lg">
                      <img
                        src={project.image}
                        alt={project.name}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                      <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between">
                        <span className="text-[10px] font-mono uppercase tracking-widest px-2.5 py-1 rounded-md bg-black/60 backdrop-blur-md text-white/90 border border-white/15">
                          {project.category}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Problem Statement Card */}
                  {spec.problemStatement ? (
                  <div className="p-5 rounded-2xl bg-white/[0.02] border border-border/80">
                    <div className="flex items-center gap-2 mb-2 text-primary text-xs font-medium">
                      <Zap size={14} />
                      <span>Problem</span>
                    </div>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      {spec.problemStatement}
                    </p>
                  </div>
                  ) : null}

                  {/* Solution Overview Card */}
                  <div className="p-5 rounded-2xl bg-white/[0.02] border border-border/80">
                    <div className="flex items-center gap-2 mb-2 text-primary text-xs font-mono uppercase tracking-widest">
                      <CheckCircle2 size={14} />
                      <span>What it does</span>
                    </div>
                    <p className="text-foreground text-sm leading-relaxed">
                      {spec.solutionOverview}
                    </p>
                  </div>

                  {/* Technologies Involved */}
                  <div>
                    <h4 className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-3">
                      Technology Stack
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {project.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="px-3 py-1.5 rounded-full text-xs font-mono bg-primary/10 border border-primary/25 text-primary"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* TAB 2: ARCHITECTURE PIPELINE */}
              {activeTab === "architecture" && (
                <motion.div
                  key="architecture"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-6"
                >
                  <div>
                    <h3 className="mb-4 font-display text-lg font-bold text-foreground">
                      Steps
                    </h3>
                    {architectureDiagram[project.name] && (
                      <iframe
                        title={`${project.name} architecture diagram`}
                        src={architectureDiagram[project.name]}
                        className="mb-4 h-[28rem] w-full rounded-xl border border-border bg-background"
                      />
                    )}
                  </div>

                  <div className="relative space-y-4">
                    {spec.pipelineSteps.map((step, idx) => (
                      <div key={step.step} className="relative group">
                        {/* Connecting vertical line */}
                        {idx < spec.pipelineSteps.length - 1 && (
                          <div className="absolute left-6 top-12 bottom-[-16px] w-0.5 bg-gradient-to-b from-primary/40 to-primary/10 -z-10" />
                        )}

                        <div className="flex items-start gap-4 p-4 rounded-2xl bg-card/80 border border-border/80 hover:border-primary/40 transition-colors shadow-sm">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/15 border border-primary/30 text-primary font-mono text-xs font-bold">
                            {step.step}
                          </div>
                          <div className="flex-1">
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                              <h4 className="font-display font-semibold text-sm text-foreground">
                                {step.title}
                              </h4>
                              <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-muted-foreground">
                                {step.tech}
                              </span>
                            </div>
                            <p className="text-xs text-muted-foreground leading-relaxed">
                              {step.description}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* TAB 3: ENGINEERING CHALLENGES */}
              {activeTab === "challenges" && (
                <motion.div
                  key="challenges"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-5"
                >
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-primary">
                      Technical Hurdles & Tradeoffs
                    </span>
                    <h3 className="text-lg font-display font-bold text-foreground mt-1 mb-4">
                      Solved Bottlenecks & Optimization
                    </h3>
                  </div>

                  {spec.challenges.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-5 rounded-2xl bg-card/80 border border-border/80 space-y-3"
                    >
                      <div className="flex items-center gap-2">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-destructive/15 text-destructive text-xs font-mono font-bold">
                          !
                        </span>
                        <h4 className="font-display font-semibold text-foreground text-sm">
                          {item.challenge}
                        </h4>
                      </div>

                      <div className="pl-8 space-y-2 text-xs">
                        <div>
                          <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                            Tradeoff / Hurdle:
                          </span>
                          <p className="text-muted-foreground mt-0.5">{item.tradeoff}</p>
                        </div>

                        <div className="pt-2 border-t border-border/40">
                          <span className="font-mono text-[10px] uppercase tracking-wider text-primary">
                            Engineering Resolution:
                          </span>
                          <p className="text-foreground font-medium mt-0.5 flex items-start gap-1.5">
                            <ArrowRight size={13} className="text-primary shrink-0 mt-0.5" />
                            <span>{item.resolution}</span>
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </motion.div>
              )}

              {/* TAB 4: METRICS & LINKS */}
              {activeTab === "metrics" && (
                <motion.div
                  key="metrics"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-6"
                >
                  {spec.benchmarks.length > 0 && (
                    <>
                      <div>
                        <span className="text-[10px] font-mono uppercase tracking-widest text-primary">
                          Notes
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {spec.benchmarks.map((b, idx) => (
                          <div
                            key={idx}
                            className="p-4 rounded-2xl bg-primary/5 border border-primary/20 flex flex-col justify-between"
                          >
                            <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
                              {b.label}
                            </span>
                            <div className="my-2 font-display text-3xl font-black text-primary tracking-tight">
                              {b.value}
                            </div>
                            <span className="text-[11px] text-muted-foreground">
                              {b.detail}
                            </span>
                          </div>
                        ))}
                      </div>
                    </>
                  )}

                  {/* External Links */}
                  <div className="pt-4 border-t border-border/60">
                    <h4 className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-3">
                      Project Artifacts
                    </h4>
                    <div className="flex flex-wrap gap-3">
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-primary flex-1 min-h-11 px-5 text-xs font-mono uppercase tracking-wider flex items-center justify-center gap-2"
                        >
                          <span>Open Live Application</span>
                          <ArrowUpRight size={14} />
                        </a>
                      )}
                      {project.codeUrl && (
                        <a
                          href={project.codeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-ghost flex-1 min-h-11 px-5 text-xs font-mono uppercase tracking-wider flex items-center justify-center gap-2"
                        >
                          <span>View Source Code</span>
                          <Code2 size={14} />
                        </a>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </div>

            {/* Bottom Action Footer */}
            <div className="px-6 py-4 border-t border-border/70 bg-card/80 backdrop-blur-md flex items-center justify-between">
              <span className="text-xs font-mono text-muted-foreground">
                Press <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-foreground border border-white/15">Esc</kbd> to exit
              </span>

              <div className="flex items-center gap-2">
                {project.liveUrl ? (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-mono text-primary hover:underline underline-offset-4"
                  >
                    <span>Launch Live</span>
                    <ArrowUpRight size={12} />
                  </a>
                ) : project.codeUrl ? (
                  <a
                    href={project.codeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-mono text-primary hover:underline underline-offset-4"
                  >
                    <span>View Code</span>
                    <Code2 size={12} />
                  </a>
                ) : null}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default memo(ProjectDetailDrawer);
