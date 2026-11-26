import Image from "next/image";
import type { Project } from "@/content/projects";

export function ProjectLogo({ project, large = false }: { project: Project; large?: boolean }) {
  if (!project.logo) return null;
  const className = `project-logo${large ? " project-logo-lg" : ""}${project.logoLight ? " project-logo-light" : ""}`;

  if (typeof project.cover !== "string") {
    return (
      <svg className={`${className} project-mark`} data-mark={project.slug} viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <use href={`${project.logo}#base`} />
        <use className="project-mark-detail" href={`${project.logo}#detail`} />
      </svg>
    );
  }

  const size = large ? 40 : 36;
  return <Image className={className} src={project.logo} alt="" aria-hidden="true" width={size} height={size} unoptimized />;
}
