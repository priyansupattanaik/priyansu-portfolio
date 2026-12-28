"use client";

import type { Project } from "@/content/projects";
import { projects } from "@/content/projects";
import { GitHubMark } from "@/components/connect/glyphs";
import { SectionHeading } from "@/components/motion/SectionHeading";
import { Button } from "@/components/ui/Button";
import { SectionTab } from "@/components/ui/SectionTab";
import { ProjectLogo } from "./ProjectLogo";
import { WorkMedia } from "./WorkMedia";

function WorkActions({ project }: { project: Project }) {
  return (
    <div className="work-film-actions">
      {project.repo && (
        <Button href={project.repo} external tone="card" icon className="repo-btn" ariaLabel={`${project.name} on GitHub`}>
          <GitHubMark />
        </Button>
      )}
      {project.live && (
        <Button href={project.live} external tone="cobalt" ariaLabel={`${project.name} live site`}>
          Live
        </Button>
      )}
    </div>
  );
}

export function WorkShowcase() {
  return (
    <div className="work-showcase">
      <div className="work-mast">
        <div className="work-mast-copy">
          <SectionTab tone="ice">02 / WORK</SectionTab>
          <SectionHeading>Work</SectionHeading>
        </div>
        <span className="work-count">{String(projects.length).padStart(2, "0")} projects</span>
      </div>
      <p className="work-row-hint">Scroll horizontally to explore all projects.</p>
      <div className="work-project-row" role="region" aria-label="Project showcases" tabIndex={0}>
        {projects.map((project) => (
          <article key={project.slug} className="work-project-card" aria-label={project.name}>
            <div className="work-project-media">
              <WorkMedia project={project} active />
            </div>
            <div className="work-project-body">
              <div className="work-film-title">
                <span className="numeral">{project.numeral}</span>
                <ProjectLogo project={project} />
              </div>
              <h3 className="card-name">{project.name}</h3>
              <p className="work-project-caption">{project.caption}</p>
              {project.role || project.outcome ? (
                <dl className="work-project-facts">
                  {project.role && <div><dt>Role</dt><dd>{project.role}</dd></div>}
                  {project.outcome && <div><dt>Outcome</dt><dd>{project.outcome}</dd></div>}
                </dl>
              ) : null}
              <ul className="work-stack-strip" aria-label={`${project.name} stack`}>
                {project.stack.map((tech) => <li key={tech} className="work-stack-pill">{tech}</li>)}
              </ul>
              <WorkActions project={project} />
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
