import { projects } from "@/content/projects";
import { SectionHeading } from "@/components/motion/SectionHeading";
import { SectionDoodles } from "@/components/ui/SectionDoodles";
import { SectionTab } from "@/components/ui/SectionTab";
import { WorkShowcase } from "./WorkShowcase";

export function Work() {
  return (
    <section id="work" className="section band-2">
      <SectionDoodles section="work" />
      <svg
        className="corner-decor decor-work"
        data-decor=""
        data-corner=""
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 80 80"
        style={{ pointerEvents: "none", zIndex: "var(--z-base)" }}
      >
        <path d="M 0 40 A 40 40 0 0 1 80 40 Z" fill="var(--cobalt)" />
      </svg>
      <div className="wrap">
        <SectionTab tone="ice">02 / WORK</SectionTab>
        <SectionHeading>Work</SectionHeading>
        <WorkShowcase />
        <noscript>
          <ul className="work-noscript-list">
            {projects.map((project) => (
              <li key={project.slug} className="work-noscript-card">
                <div className="work-noscript-head">
                  <span className="numeral">{project.numeral}</span>
                  <h3 className="card-name">{project.name}</h3>
                </div>
                <p className="caption">{project.caption}</p>
                <div className="work-noscript-links">
                  {project.repo ? (
                    <a href={project.repo} target="_blank" rel="noopener noreferrer">GitHub</a>
                  ) : null}
                  {project.live ? (
                    <a href={project.live} target="_blank" rel="noopener noreferrer">Live</a>
                  ) : null}
                  {project.caseStudy ? (
                    <a href={`/work/${project.slug}`}>Case study</a>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </noscript>
      </div>
    </section>
  );
}
