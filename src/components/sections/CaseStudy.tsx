import type { Project } from "@/content/projects";
import { projects } from "@/content/projects";
import { CoverCopilot } from "@/components/covers/CoverCopilot";
import { CoverPromptLab } from "@/components/covers/CoverPromptLab";
import { CoverVision } from "@/components/covers/CoverVision";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/Button";
import { GitHubMark } from "@/components/connect/glyphs";

const covers = { copilot: CoverCopilot, vision: CoverVision, prompt: CoverPromptLab };

export function CaseStudy({ project }: { project: Project }) {
  const Cover = covers[project.cover];
  const next = projects.find((item) => item.caseStudy && item.slug !== project.slug);
  return (
    <main id="main" tabIndex={-1} className="section page-top band">
      <div className="wrap study-stack">
        <Reveal anim="pop" extrude bar>
        <article className="lift" data-sh="6" data-r="16">
          <span className="lift-s" data-shadow="" aria-hidden="true" />
          <div className="lift-f card-face">
            <header className="card-bar" data-tone={project.tone}>
              <span className="numeral">{project.numeral}</span>
              <h1 className="section-title study-title">{project.name}</h1>
            </header>
            <div className="project-copy study-project-copy">
              <p className="caption">{project.caption}</p>
            </div>
          </div>
        </article>
        </Reveal>
        <div className="study">
          <div className="study-media">
            <Cover />
          </div>
          <div className="study-copy">
            {project.scenes.map((scene, index) => (
              <Reveal key={scene.label} anim="pop" i={index} extrude>
              <article className="lift" data-sh="6" data-r="16">
                <span className="lift-s" data-shadow="" aria-hidden="true" />
                <div className="lift-f card-face scene">
                  <p className="scene-label">{scene.label}</p>
                  {scene.label === "Links" ? (
                    <div className="link-row">
                      {project.repo ? (
                        <Button href={project.repo} external tone="card" className="pill repo-btn" ariaLabel="GitHub repository">
                          <GitHubMark />
                        </Button>
                      ) : null}
                      {project.live ? (
                        <Button href={project.live} external tone="card" className="pill">Live</Button>
                      ) : null}
                    </div>
                  ) : null}
                  {scene.lines.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </div>
              </article>
              </Reveal>
            ))}
          </div>
        </div>
        {next ? (
          <Reveal anim="pop" extrude>
          <a className="lift next-project" data-sh="6" data-r="16" href={`/work/${next.slug}`}>
            <span className="lift-s" data-shadow="" aria-hidden="true" />
            <span className="lift-f card-face scene">
              <span className="scene-label">Next project</span>
              <span className="display-sm">{next.name}</span>
            </span>
          </a>
          </Reveal>
        ) : null}
      </div>
    </main>
  );
}
