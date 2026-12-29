"use client";

import { useSyncExternalStore } from "react";
import type { Project } from "@/content/projects";
import { projects } from "@/content/projects";
import { GitHubMark } from "@/components/connect/glyphs";
import { SectionHeading } from "@/components/motion/SectionHeading";
import { Button } from "@/components/ui/Button";
import { SectionTab } from "@/components/ui/SectionTab";
import { ProjectLogo } from "./ProjectLogo";
import { WorkRibbon } from "./WorkRibbon";
import "@/styles/work-scenes.css";

function useMedia(query: string, serverSnapshot: boolean) {
  return useSyncExternalStore(
    (onStoreChange) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", onStoreChange);
      return () => media.removeEventListener("change", onStoreChange);
    },
    () => window.matchMedia(query).matches,
    () => serverSnapshot,
  );
}

function WorkActions({ project }: { project: Project }) {
  return (
    <div className="work-film-actions">
      {project.repo ? (
        <Button href={project.repo} external tone="card" icon className="repo-btn" ariaLabel={`${project.name} on GitHub`}>
          <GitHubMark />
        </Button>
      ) : null}
      {project.live ? (
        <Button href={project.live} external tone="cobalt" ariaLabel={`${project.name} live site`}>
          Live
        </Button>
      ) : null}
    </div>
  );
}

function ProjectCopy({ project }: { project: Project }) {
  return (
    <>
      <div className="work-film-title">
        <span className="numeral">{project.numeral}</span>
        <ProjectLogo project={project} />
        <h3 className="card-name">{project.name}</h3>
      </div>
      <p className="cinema-caption">{project.caption}</p>
      {project.role || project.outcome ? (
        <dl className="work-film-facts">
          {project.role ? <div><dt>Role</dt><dd>{project.role}</dd></div> : null}
          {project.outcome ? <div><dt>Outcome</dt><dd>{project.outcome}</dd></div> : null}
        </dl>
      ) : null}
      <ul className="work-stack-strip" aria-label={`${project.name} stack`}>
        {project.stack.map((tech) => <li key={tech} className="work-stack-pill">{tech}</li>)}
      </ul>
      <WorkActions project={project} />
    </>
  );
}

function WorkMast() {
  return (
    <div className="work-mast">
      <div className="work-mast-copy">
        <SectionTab tone="ice">02 / WORK</SectionTab>
        <SectionHeading>Work</SectionHeading>
      </div>
      <span className="work-count">{String(projects.length).padStart(2, "0")} projects</span>
    </div>
  );
}

export function WorkShowcase() {
  const reduced = useMedia("(prefers-reduced-motion: reduce)", true);
  const desktop = useMedia("(min-width: 900px)", false);

  return (
    <div className="work-showcase">
      <div className="wrap">
        <WorkMast />
        <WorkRibbon
          reduced={reduced}
          desktop={desktop}
          detail={(project) => <ProjectCopy project={project} />}
        />
      </div>
    </div>
  );
}
