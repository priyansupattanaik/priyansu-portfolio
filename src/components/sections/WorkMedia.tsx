"use client";

import type { Project } from "@/content/projects";
import { Project3DStage } from "@/components/covers/Project3DStage";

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
    <Project3DStage
      slug={project.slug}
      name={project.name}
      active={active}
      armed={armed}
    />
  );
}
