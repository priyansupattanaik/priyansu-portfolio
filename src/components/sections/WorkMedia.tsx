"use client";

import type { Project } from "@/content/projects";
import { ProjectShowcaseStage } from "@/components/covers/ProjectShowcaseStage";

export function WorkMedia({
  project,
  active,
  armed = active,
}: {
  project: Project;
  active: boolean;
  armed?: boolean;
}) {
  return (
    <ProjectShowcaseStage
      slug={project.slug}
      name={project.name}
      active={active}
      armed={armed}
    />
  );
}
