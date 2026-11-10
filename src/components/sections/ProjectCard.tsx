import type { Project } from "@/content/projects";
import { CoverCopilot } from "@/components/covers/CoverCopilot";
import { CoverPromptLab } from "@/components/covers/CoverPromptLab";
import { CoverVision } from "@/components/covers/CoverVision";
import { Button } from "@/components/ui/Button";
import { GitHubMark } from "@/components/connect/glyphs";

const covers = {
  copilot: CoverCopilot,
  vision: CoverVision,
  prompt: CoverPromptLab,
};

export function ProjectCard({ project, wide = false }: { project: Project; wide?: boolean }) {
  const Cover = covers[project.cover];
  return (
    <article className={`lift project ${wide ? "project-wide" : ""}`} data-sh="6" data-r="16">
      <span className="lift-s" data-shadow="" aria-hidden="true" />
      <div className="lift-f card-face">
        <header className="card-bar" data-tone={project.tone}>
          <span className="numeral">{project.numeral}</span>
          {project.caseStudy ? (
            <h3 className="card-name">
              <a className="stretch" href={`/work/${project.slug}`}>{project.name}</a>
            </h3>
          ) : (
            <h3 className="card-name">{project.name}</h3>
          )}
        </header>
        <div className={wide ? "project-body wide-body" : "project-body"}>
          <div className="project-copy">
            {wide ? null : <Cover />}
            <p className="caption">{project.caption}</p>
            <div className="link-row">
              {project.repo ? (
                <Button href={project.repo} external tone="card" className="pill repo-btn" ariaLabel="GitHub repository">
                  <GitHubMark />
                </Button>
              ) : null}
              {project.live ? (
                <Button href={project.live} external tone="card" className="pill">
                  Live
                </Button>
              ) : null}
            </div>
          </div>
          {wide ? <Cover /> : null}
        </div>
      </div>
    </article>
  );
}
