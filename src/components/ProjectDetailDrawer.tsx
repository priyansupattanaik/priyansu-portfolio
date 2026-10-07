import { useEffect, memo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  ArrowUpRight,
  Code2,
  Cpu,
  Layers,
  Zap,
  Workflow,
} from "lucide-react";
import type { ProjectItem } from "../utils/portfolioIndex";
import { getArchitectureForProject } from "../data/project-architectures";
import { MandalaMotif } from "./IndiaMotifs";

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

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      setActiveTab("overview");
    }
  }, [isOpen, project?.id]);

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

  const archSpec = getArchitectureForProject(project);
  const diagramUrl = architectureDiagram[project.name];

  const tabs: Array<{ key: TabKey; label: string; icon: React.ReactNode }> = [
    { key: "overview", label: "Overview", icon: <Layers size={14} /> },
    { key: "architecture", label: "Architecture", icon: <Workflow size={14} /> },
    { key: "challenges", label: "Challenges", icon: <Zap size={14} /> },
    { key: "metrics", label: "Metrics & Stack", icon: <Cpu size={14} /> },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Project details">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            aria-hidden="true"
          />

          {/* Drawer Panel */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="relative z-10 w-full max-w-2xl h-full bg-[#FCFCFC] border-l border-stone-200 shadow-2xl flex flex-col text-[#1F1F1F] overflow-hidden"
          >
            {/* Header */}
            <div className="p-6 border-b border-stone-200 bg-white flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono uppercase tracking-wider text-saffron-800 bg-saffron-50 border border-saffron-200">
                    {project.category}
                  </span>
                  <span className="text-xs font-mono text-stone-400">·</span>
                  <span className="text-xs font-mono text-stone-500">System Blueprint</span>
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-normal text-[#1F1F1F] tracking-tight truncate">
                  {project.name}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-full text-stone-400 hover:text-stone-900 hover:bg-stone-100 transition-colors"
                aria-label="Close project drawer"
              >
                <X size={20} />
              </button>
            </div>

            {/* Tab navigation */}
            <div className="px-6 border-b border-stone-200 bg-white flex gap-2 overflow-x-auto no-scrollbar">
              {tabs.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setActiveTab(t.key)}
                  className={`flex items-center gap-2 py-3 px-3 text-xs font-mono border-b-2 transition-colors whitespace-nowrap ${
                    activeTab === t.key
                      ? "border-saffron-500 text-saffron-700 font-semibold"
                      : "border-transparent text-stone-500 hover:text-stone-900"
                  }`}
                >
                  {t.icon}
                  <span>{t.label}</span>
                </button>
              ))}
            </div>

            {/* Scrollable Content Body */}
            <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6">
              {/* Tab 1: Overview */}
              {activeTab === "overview" && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-6"
                >
                  <div>
                    <h3 className="text-xs font-mono uppercase tracking-widest text-saffron-700 mb-2 font-medium">
                      Core Mission
                    </h3>
                    <p className="text-base text-[#4A4A4A] leading-relaxed">
                      {project.description}
                    </p>
                  </div>

                  {archSpec?.problemStatement && (
                    <div className="p-5 rounded-2xl bg-white border border-stone-200 space-y-2">
                      <h4 className="text-xs font-mono uppercase tracking-wider text-stone-500 font-medium">
                        Problem Statement
                      </h4>
                      <p className="text-sm text-[#4A4A4A] leading-relaxed">
                        {archSpec.problemStatement}
                      </p>
                    </div>
                  )}

                  {archSpec?.solutionOverview && (
                    <div className="p-5 rounded-2xl bg-saffron-50/50 border border-saffron-200/80 space-y-2">
                      <h4 className="text-xs font-mono uppercase tracking-wider text-saffron-800 font-medium">
                        Solution Overview
                      </h4>
                      <p className="text-sm text-[#4A4A4A] leading-relaxed">
                        {archSpec.solutionOverview}
                      </p>
                    </div>
                  )}

                  {diagramUrl && (
                    <div className="pt-2">
                      <a
                        href={diagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-xs font-mono text-saffron-700 hover:text-saffron-900 underline underline-offset-4"
                      >
                        <Workflow size={13} />
                        <span>Open Interactive Data Flow Diagram</span>
                        <ArrowUpRight size={13} />
                      </a>
                    </div>
                  )}
                </motion.div>
              )}

              {/* Tab 2: Architecture */}
              {activeTab === "architecture" && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-6"
                >
                  <h3 className="text-xs font-mono uppercase tracking-widest text-saffron-700 font-medium">
                    Execution Pipeline
                  </h3>

                  {archSpec?.pipelineSteps && archSpec.pipelineSteps.length > 0 ? (
                    <div className="space-y-4">
                      {archSpec.pipelineSteps.map((step, idx) => (
                        <div
                          key={idx}
                          className="p-4 rounded-xl bg-white border border-stone-200 flex items-start gap-4"
                        >
                          <span className="flex items-center justify-center w-6 h-6 rounded-full bg-saffron-100 text-saffron-800 font-mono text-xs font-bold shrink-0 mt-0.5">
                            {idx + 1}
                          </span>
                          <div className="min-w-0">
                            <h4 className="text-sm font-semibold text-[#1F1F1F] mb-1">
                              {step.title || (step as any).name}
                            </h4>
                            <p className="text-xs text-[#555] leading-relaxed">
                              {step.description}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-stone-500">Pipeline specification available upon request.</p>
                  )}
                </motion.div>
              )}

              {/* Tab 3: Challenges */}
              {activeTab === "challenges" && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-5"
                >
                  <h3 className="text-xs font-mono uppercase tracking-widest text-saffron-700 font-medium">
                    Key Engineering Hurdles
                  </h3>

                  {archSpec?.challenges && archSpec.challenges.length > 0 ? (
                    <div className="space-y-4">
                      {archSpec.challenges.map((c, idx) => (
                        <div key={idx} className="p-5 rounded-2xl bg-white border border-stone-200 space-y-2">
                          <h4 className="text-sm font-semibold text-[#1F1F1F] flex items-center gap-2">
                            <span className="h-1.5 w-1.5 rounded-full bg-saffron-500" />
                            {c.challenge || (c as any).title}
                          </h4>
                          <p className="text-xs text-stone-600 leading-relaxed pl-3.5">
                            <strong className="text-stone-800">Challenge: </strong>
                            {c.tradeoff || (c as any).description}
                          </p>
                          {c.resolution && (
                            <p className="text-xs text-saffron-900 bg-saffron-50/70 p-2.5 rounded-lg border border-saffron-100 mt-2">
                              <strong>Resolution: </strong>
                              {c.resolution}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-stone-500">No challenge entries logged for this system.</p>
                  )}
                </motion.div>
              )}

              {/* Tab 4: Metrics & Stack */}
              {activeTab === "metrics" && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-6"
                >
                  <div>
                    <h3 className="text-xs font-mono uppercase tracking-widest text-saffron-700 font-medium mb-3">
                      Technology Matrix
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {project.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="px-3 py-1 rounded-lg text-xs font-mono bg-white border border-stone-200 text-[#1F1F1F]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  {archSpec?.benchmarks && archSpec.benchmarks.length > 0 && (
                    <div>
                      <h3 className="text-xs font-mono uppercase tracking-widest text-saffron-700 font-medium mb-3">
                        Key Performance Benchmarks
                      </h3>
                      <div className="grid grid-cols-2 gap-3">
                        {archSpec.benchmarks.map((m, idx) => (
                          <div key={idx} className="p-4 rounded-xl bg-white border border-stone-200">
                            <div className="font-display text-xl text-saffron-700 font-medium">{m.value}</div>
                            <div className="text-xs font-mono text-stone-500 mt-0.5">{m.label}</div>
                            {m.detail && <div className="text-[11px] text-stone-400 mt-1">{m.detail}</div>}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="pt-4 border-t border-stone-200">
                    <h4 className="text-xs font-mono uppercase tracking-widest text-stone-500 mb-3">
                      Project Links
                    </h4>
                    <div className="flex flex-wrap gap-3">
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-sarvam-primary flex-1 min-h-11 px-5 text-xs font-mono uppercase tracking-wider justify-center"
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
                          className="btn-sarvam-secondary flex-1 min-h-11 px-5 text-xs font-mono uppercase tracking-wider justify-center"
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

            {/* Bottom Footer */}
            <div className="px-6 py-4 border-t border-stone-200 bg-stone-50 flex items-center justify-between text-xs font-mono text-stone-500">
              <span>
                Press <kbd className="px-1.5 py-0.5 rounded bg-white border border-stone-300 text-stone-800">Esc</kbd> to close
              </span>
              <div className="flex items-center gap-1 text-saffron-700">
                <MandalaMotif size={16} className="w-4 h-4" />
                <span>Priyansu Pattanaik</span>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default memo(ProjectDetailDrawer);
