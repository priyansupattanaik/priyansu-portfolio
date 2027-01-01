import type { ReactNode } from "react";
import Image from "next/image";
import { getBlurDataURL } from "@/content/blurhash";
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
};

export function ProjectLogo({ project, large = false }: { project: Project; large?: boolean }) {
  if (project.logo) {
    const size = large ? 40 : 36;
    const vision = project.slug === "vision-guard-ai" ? " project-logo-vision" : "";
    const className = `project-logo${large ? " project-logo-lg" : ""}${project.logoLight ? " project-logo-light" : ""}${vision}`;
    const blur = getBlurDataURL(project.logo);
    return (
      <Image
        className={className}
        src={project.logo}
        alt=""
        aria-hidden="true"
        width={size}
        height={size}
        sizes={`${size}px`}
        placeholder={blur ? "blur" : undefined}
        blurDataURL={blur}
      />
    );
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
