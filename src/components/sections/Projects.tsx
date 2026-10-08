import { FEATURED_PROJECTS } from "../../data/content";
import Panel from "../layout/Panel";
import ProjectCard from "./ProjectCard";

export default function Projects() {
  const [first, ...rest] = FEATURED_PROJECTS;
  return (
    <Panel id="projects" title="Projects" count={5} hold={240}>
      <div className="project-grid">
        <div className="stag-item is-featured" style={{ ["--i" as string]: 0 }}>
          <ProjectCard project={first} featured />
        </div>
        {rest.map((project, index) => (
          <div key={project.id} className="stag-item" style={{ ["--i" as string]: index + 1 }}>
            <ProjectCard project={project} />
          </div>
        ))}
      </div>
    </Panel>
  );
}
