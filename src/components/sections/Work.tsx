import { projects } from "@/content/projects";
import { WorkShowcase } from "./WorkShowcase";

export function Work() {
  return (
    <section id="work" className="section band-2">
      <div className="wrap">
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
