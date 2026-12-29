import type { ReactNode } from "react";
import Image from "next/image";
import type { Project } from "@/content/projects";

const stroke = {
  stroke: "currentColor",
  strokeWidth: 4,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

const marks: Record<string, ReactNode> = {
  "career-copilot": (
    <>
      <circle cx="32" cy="34" r="18" {...stroke} />
      <path d="M18 46c4-8 10-12 14-12s10 4 14 12" {...stroke} />
      <g className="project-mark-detail">
        <path d="M32 10v14M26 16l6-6 6 6" {...stroke} stroke="var(--cobalt)" />
      </g>
    </>
  ),
  "vision-guard-ai": (
    <>
      <path d="M8 32s9-14 24-14 24 14 24 14-9 14-24 14S8 32 8 32Z" {...stroke} />
      <g className="project-mark-detail">
        <circle cx="32" cy="32" r="7" {...stroke} stroke="var(--cobalt)" />
        <path d="M37 37l8 8" {...stroke} stroke="var(--cobalt)" />
      </g>
    </>
  ),
  aegisnode: (
    <>
      <path d="M32 8 12 16v14c0 13 8.5 22 20 26 11.5-4 20-13 20-26V16L32 8Z" {...stroke} />
      <g className="project-mark-detail">
        <path d="M23 27l9-5 9 5v10l-9 5-9-5V27Z" {...stroke} stroke="var(--cobalt)" />
        <path d="M23 27l9 5 9-5M32 32v10" {...stroke} stroke="var(--cobalt)" />
      </g>
    </>
  ),
  "resuscanner-ai": (
    <>
      <rect x="14" y="10" width="36" height="44" rx="6" {...stroke} />
      <path d="M22 22h20M22 32h14M22 42h18" {...stroke} />
      <g className="project-mark-detail">
        <path d="M10 28h44" {...stroke} stroke="var(--cobalt)" />
      </g>
    </>
  ),
  "pdf-qa": (
    <>
      <path d="M14 10h20l10 10v34H14V10Z" {...stroke} />
      <path d="M34 10v10h10M21 30h16M21 40h10" {...stroke} />
      <g className="project-mark-detail">
        <rect x="30" y="34" width="22" height="16" rx="5" fill="var(--card)" stroke="var(--cobalt)" strokeWidth="4" />
        <path d="M37 42h8" {...stroke} stroke="var(--cobalt)" />
      </g>
    </>
  ),
  "prompt-lab": (
    <>
      <rect x="10" y="12" width="44" height="40" rx="8" {...stroke} />
      <path d="M20 26l8 6-8 6" {...stroke} />
      <g className="project-mark-detail">
        <path d="M32 38h12" {...stroke} stroke="var(--cobalt)" />
      </g>
    </>
  ),
  stockwise: (
    <>
      <path d="M10 50h44" {...stroke} />
      <path d="M18 24v18M18 18v6M18 42v4" {...stroke} />
      <rect x="14" y="24" width="8" height="14" rx="2" fill="currentColor" />
      <path d="M46 20v20M46 14v6M46 40v6" {...stroke} />
      <rect x="42" y="22" width="8" height="14" rx="2" fill="currentColor" />
      <g className="project-mark-detail">
        <path d="M32 14v32" {...stroke} stroke="var(--cobalt)" />
        <rect x="28" y="20" width="8" height="18" rx="2" fill="var(--cobalt)" />
      </g>
    </>
  ),
  "job-mapper": (
    <>
      <path d="M10 46l14-6 16 6 14-6V18l-14 6-16-6-14 6v22Z" {...stroke} />
      <g className="project-mark-detail">
        <path d="M32 10c-5.5 0-10 4.5-10 10 0 7.5 10 17 10 17s10-9.5 10-17c0-5.5-4.5-10-10-10Z" fill="var(--card)" stroke="var(--cobalt)" strokeWidth="4" />
        <circle cx="32" cy="20" r="3" fill="var(--cobalt)" />
      </g>
    </>
  ),
  "ai-toolbox": (
    <>
      <rect x="12" y="12" width="16" height="16" rx="4" {...stroke} />
      <rect x="12" y="36" width="16" height="16" rx="4" {...stroke} />
      <rect x="36" y="36" width="16" height="16" rx="4" {...stroke} />
      <g className="project-mark-detail">
        <rect x="36" y="12" width="16" height="16" rx="4" fill="var(--cobalt)" stroke="var(--cobalt)" strokeWidth="4" />
      </g>
    </>
  ),
  "composio-research-agent": (
    <>
      <circle cx="27" cy="27" r="15" {...stroke} />
      <path d="M38 38l14 14" {...stroke} />
      <g className="project-mark-detail">
        <path d="M21 27l4 4 9-9" {...stroke} stroke="var(--cobalt)" />
      </g>
    </>
  ),
};

export function ProjectLogo({ project, large = false }: { project: Project; large?: boolean }) {
  if (project.slug === "vision-guard-ai" && !large) {
    return (
      <svg className="project-logo project-mark project-logo-vision" viewBox="0 0 64 64"
        aria-hidden="true" focusable="false">
        <g fill="currentColor">
          <rect x="6" y="24" width="8" height="18" rx="2" />
          <rect x="17" y="18" width="8" height="30" rx="2" />
          <rect x="39" y="18" width="8" height="30" rx="2" />
          <rect x="50" y="24" width="8" height="18" rx="2" />
        </g>
        <g className="vision-mark-accent">
          <rect x="28" y="14" width="8" height="38" rx="2" fill="currentColor" />
          <rect x="23" y="10" width="18" height="46" rx="5" fill="none" stroke="currentColor" strokeWidth="3.5" />
          <circle cx="32" cy="33" r="3.25" fill="none" stroke="var(--paper)" strokeWidth="2.75" />
        </g>
      </svg>
    );
  }
  if (project.logo) {
    const size = large ? 40 : 36;
    const vision = project.slug === "vision-guard-ai" ? " project-logo-vision" : "";
    const className = `project-logo${large ? " project-logo-lg" : ""}${project.logoLight ? " project-logo-light" : ""}${vision}`;
    return <Image className={className} src={project.logo} alt="" aria-hidden="true" width={size} height={size} unoptimized />;
  }

  const glyph = marks[project.slug];
  if (!glyph) return null;
  const className = `project-logo${large ? " project-logo-lg" : ""} project-mark`;

  return (
    <svg
      className={className}
      data-mark={project.slug}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      focusable="false"
      style={{ pointerEvents: "none" }}
    >
      {glyph}
    </svg>
  );
}
