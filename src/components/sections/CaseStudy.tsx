import { createElement } from "react";
import type { Project } from "@/content/projects";
import { projects } from "@/content/projects";
import { CoverCopilot } from "@/components/covers/CoverCopilot";
import { CoverPromptLab } from "@/components/covers/CoverPromptLab";
import { CoverVision } from "@/components/covers/CoverVision";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/Button";
import { GitHubMark } from "@/components/connect/glyphs";
import { ProjectLogo } from "./ProjectLogo";
import { ProjectWorkflow } from "./ProjectWorkflow";

const covers = { copilot: CoverCopilot, vision: CoverVision, prompt: CoverPromptLab };
const caseStudies = projects.filter((item) => item.caseStudy);

export function CaseStudy({ project }: { project: Project }) {
  const index = caseStudies.findIndex((item) => item.slug === project.slug);
  const next = caseStudies[(index + 1) % caseStudies.length];
  return (
    <main id="main" tabIndex={-1} className="section page-top band">
      <div className="wrap study-stack">
        <Reveal anim="pop" extrude bar>
        <article className="lift" data-sh="6" data-r="16">
          <span className="lift-s" data-shadow="" aria-hidden="true" />
          <div className="lift-f card-face">
            <header className="card-bar" data-tone={project.tone}>
              <span className="numeral">{project.numeral}</span>
              <ProjectLogo project={project} large />
              <h1 className="section-title study-title">{project.name}</h1>
            </header>
            <div className="project-copy study-project-copy">
              <p className="caption">{project.caption}</p>
              {project.role || project.outcome ? (
                <div className="work-meta-slots">
                  {project.role ? (
                    <p className="work-slot">
                      <span className="work-slot-label">Role</span> {project.role}
                    </p>
                  ) : null}
                  {project.outcome ? (
                    <p className="work-slot">
                      <span className="work-slot-label">Outcome</span> {project.outcome}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>
        </article>
        </Reveal>
        <div className="study">
          <div className="study-media">
            {typeof project.cover === "string"
              ? createElement(covers[project.cover])
              : <ProjectWorkflow project={project} steps={project.cover} />}
            {project.slug === "forestguard" ? (
              <p className="study-preview-credit">
                Waveform and spectrogram derived from <a href="https://freesound.org/people/nfrae/sounds/100032/">rose_bark.wav by nfrae</a>,
                via <a href="https://github.com/karolpiczak/ESC-50">ESC-10</a>.
              </p>
            ) : null}
            {project.slug === "job-mapper" ? (
              <p className="study-preview-credit">
                Preview map uses <a href="https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-land/">Natural Earth</a> coastline
                and <a href="https://www.geonames.org/1275339/mumbai.html">GeoNames</a> for the Mumbai reference point.
              </p>
            ) : null}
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
                        <Button href={project.repo} external tone="card" icon className="repo-btn" ariaLabel="GitHub repository">
                          <GitHubMark />
                        </Button>
                      ) : null}
                      {project.live ? (
                        <Button href={project.live} external tone="card">Live</Button>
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
        {next && next.slug !== project.slug ? (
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
