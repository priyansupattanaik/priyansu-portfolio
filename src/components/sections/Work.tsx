import { projects } from "@/content/projects";
import { WorkShowcase } from "./WorkShowcase";

export function Work() {
  return (
    <section id="work" className="section">
      <div className="wrap">
        <p className="section-kicker">01 / SELECTED WORK</p>
        <div className="section-head-row">
          <h2 className="section-title">Work</h2>
          <p className="section-sub">
            AI systems, multi-agent pipelines, computer vision, and developer tooling built end-to-end.
          </p>
        </div>
        <WorkShowcase />
        <noscript>
          <ul className="work-noscript-list">
            {projects.map((project) => (
              <li key={project.slug} className="work-noscript-card">
                <div className="work-noscript-head">
                  <span className="mono-num">{project.numeral}</span>
                  <h3>{project.name}</h3>
                </div>
                <p>{project.caption}</p>
              </li>
            ))}
          </ul>
        </noscript>
      </div>
    </section>
  );
}
