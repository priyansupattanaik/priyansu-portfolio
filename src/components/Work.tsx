import { memo, useState, useEffect } from "react";
import { ArrowUpRight } from "lucide-react";
import data from "../data/data.tsx";
import ProjectTile from "./ProjectTile";

interface WorkProject {
  id: string;
  name: string;
  description: string;
  technologies: string[];
  liveUrl?: string;
  codeUrl?: string;
  gradient: "periwinkle" | "saffron" | "leaf" | "indigo" | "clay";
  motif: "lotus" | "arch" | "rosette" | "jali" | "stepwell" | "kolam";
}

// 1 line max 15 words factual description per project
const WORK_PROJECTS: WorkProject[] = [
  {
    id: "career-copilot",
    name: "Career Copilot",
    description: "Full-stack career portal for resume parsing, mock interviews, and applicant tracking with automated background jobs.",
    technologies: ["React", "FastAPI", "Python", "PostgreSQL", "WebSockets"],
    liveUrl: "https://careercopilotai.vercel.app/",
    codeUrl: "https://github.com/priyansupattanaik/career-copilot",
    gradient: "saffron",
    motif: "lotus",
  },
  {
    id: "vision-guard",
    name: "Vision Guard",
    description: "Surveillance video indexing pipeline using SSIM deduplication, object tracking, and timestamp vector search.",
    technologies: ["Python", "FastAPI", "OpenCV", "Vector Search"],
    codeUrl: "https://github.com/priyansupattanaik/visionguard-VideoRAG",
    gradient: "periwinkle",
    motif: "arch",
  },
  {
    id: "quickdesk",
    name: "QuickDesk",
    description: "Helpdesk support platform with automated ticket routing, search indexing, and real-time status updates.",
    technologies: ["React", "FastAPI", "PostgreSQL", "SQLAlchemy"],
    codeUrl: "https://github.com/priyansupattanaik/QuickDesk",
    gradient: "leaf",
    motif: "stepwell",
  },
  {
    id: "arcade-game",
    name: "Arcade",
    description: "Browser Pong and classic mini-games engine implemented with vanilla JavaScript and canvas.",
    technologies: ["JavaScript", "HTML5 Canvas", "CSS3"],
    liveUrl: "https://thepandorabox.netlify.app/",
    codeUrl: "https://github.com/priyansupattanaik",
    gradient: "indigo",
    motif: "rosette",
  },
  {
    id: "resume-scanner",
    name: "Resume Scanner",
    description: "Streamlit application analyzing candidate resume structure, keywords, formatting, and readability metrics.",
    technologies: ["Python", "Streamlit", "Text Analysis"],
    liveUrl: "https://resuscanner.netlify.app",
    codeUrl: "https://github.com/priyansupattanaik/resuscanner.ai",
    gradient: "clay",
    motif: "jali",
  },
  {
    id: "peer-drop",
    name: "Peer Drop",
    description: "Browser-based peer-to-peer file transfer running directly over WebRTC and WebSockets.",
    technologies: ["WebRTC", "PeerJS", "TypeScript"],
    liveUrl: "https://peer-drop.netlify.app/",
    codeUrl: "https://github.com/priyansupattanaik/peerdrop",
    gradient: "periwinkle",
    motif: "kolam",
  },
  {
    id: "aegis-node",
    name: "Aegis Node",
    description: "Windows security CLI middleware that inspects and blocks malicious or typosquatted npm packages.",
    technologies: ["TypeScript", "Node.js", "CLI Security"],
    liveUrl: "https://npm-aegisnode.vercel.app",
    codeUrl: "https://github.com/priyansupattanaik/aegis-node",
    gradient: "saffron",
    motif: "arch",
  },
  {
    id: "meteor-drift",
    name: "Meteor Drift",
    description: "Webcam gesture-controlled arcade game steering a rocket through an asteroid field.",
    technologies: ["TypeScript", "OpenCV", "Canvas"],
    liveUrl: "https://meteordrift.netlify.app/",
    codeUrl: "https://github.com/priyansupattanaik/meteordrift",
    gradient: "leaf",
    motif: "rosette",
  },
];

const Work = () => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const check = () => setIsDesktop(window.innerWidth >= 1024);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const featured = WORK_PROJECTS.slice(0, 2);
  const remaining = WORK_PROJECTS.slice(2);

  return (
    <section id="work" className="w-full">
      <h2 className="font-display text-[28px] sm:text-[32px] text-[#1C1C1C] font-normal tracking-tight mb-8 sm:mb-10">
        Work
      </h2>

      {/* First 2 projects as larger featured rows */}
      <div className="space-y-12 sm:space-y-14 mb-14 sm:mb-16">
        {featured.map((proj, idx) => (
          <div
            key={proj.id}
            className={`grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 items-center ${
              idx % 2 === 1 ? "md:grid-flow-dense" : ""
            }`}
          >
            {/* Visual tile */}
            <div
              className={`w-full aspect-[16/10] sm:aspect-[16/9] md:aspect-auto md:h-[220px] rounded-[20px] ${
                idx % 2 === 1 ? "md:col-start-8 md:col-span-5" : "md:col-span-5"
              }`}
            >
              <ProjectTile
                gradient={proj.gradient}
                motif={proj.motif}
                className="w-full h-full"
              />
            </div>

            {/* Content block */}
            <div
              className={`flex flex-col justify-center ${
                idx % 2 === 1 ? "md:col-start-1 md:col-span-7" : "md:col-span-7"
              }`}
            >
              <h3 className="font-display text-2xl sm:text-3xl text-[#1C1C1C] font-normal tracking-tight">
                {proj.name}
              </h3>
              <p className="mt-2 text-[15px] sm:text-[16px] text-[#6B6B6B] leading-relaxed">
                {proj.description}
              </p>
              <div className="mt-3 text-xs font-mono text-[#6B6B6B]">
                {proj.technologies.join(" · ")}
              </div>
              <div className="mt-4 flex items-center gap-4 text-xs font-mono">
                {proj.liveUrl && (
                  <a
                    href={proj.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#1C1C1C] hover:text-[#D96A32] transition-colors link-underline"
                  >
                    <span>Live</span>
                    <ArrowUpRight size={12} className="text-[#D96A32]" />
                  </a>
                )}
                {proj.codeUrl && (
                  <a
                    href={proj.codeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#1C1C1C] hover:text-[#D96A32] transition-colors link-underline"
                  >
                    <span>Code</span>
                    <ArrowUpRight size={12} className="text-[#6B6B6B]" />
                  </a>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Remaining projects as clean numbered list */}
      <div className="relative border-t border-[#E7E7E5]">
        {remaining.map((proj, idx) => {
          const numStr = String(idx + 1).padStart(2, "0");
          return (
            <div
              key={proj.id}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="group relative py-5 sm:py-6 border-b border-[#E7E7E5] flex flex-col md:flex-row md:items-baseline justify-between gap-3 md:gap-6 transition-colors"
            >
              {/* Left col: Number + Name + Description */}
              <div className="flex-1 min-w-0 pr-4">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="font-mono text-xs text-[#6B6B6B] tabular-nums shrink-0">
                    {numStr}
                  </span>
                  <span className="font-display text-lg sm:text-xl text-[#1C1C1C] group-hover:text-[#D96A32] transition-colors">
                    {proj.name}
                  </span>
                  <span className="text-sm text-[#6B6B6B]">
                    {proj.description}
                  </span>
                </div>
              </div>

              {/* Right col: Stack + Links */}
              <div className="flex flex-wrap items-center gap-4 text-xs font-mono shrink-0">
                <span className="text-[#6B6B6B] hidden sm:inline">
                  {proj.technologies.slice(0, 3).join(" · ")}
                </span>
                <div className="flex items-center gap-3">
                  {proj.liveUrl && (
                    <a
                      href={proj.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-0.5 text-[#1C1C1C] hover:text-[#D96A32] transition-colors link-underline"
                    >
                      <span>Live</span>
                      <ArrowUpRight size={11} className="text-[#D96A32]" />
                    </a>
                  )}
                  {proj.codeUrl && (
                    <a
                      href={proj.codeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-0.5 text-[#1C1C1C] hover:text-[#D96A32] transition-colors link-underline"
                    >
                      <span>Code</span>
                      <ArrowUpRight size={11} className="text-[#6B6B6B]" />
                    </a>
                  )}
                </div>
              </div>

              {/* Desktop Hover Preview Tile floating on right */}
              {isDesktop && hoveredIdx === idx && (
                <div
                  className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 z-20 w-[140px] h-[88px] rounded-[14px] shadow-md overflow-hidden animate-fade-in hidden lg:block"
                  aria-hidden="true"
                >
                  <ProjectTile
                    gradient={proj.gradient}
                    motif={proj.motif}
                    className="w-full h-full"
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default memo(Work);
