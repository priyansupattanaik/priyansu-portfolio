import { projects } from "@/content/projects";
import { Reveal } from "@/components/motion/Reveal";
import { SectionTab } from "@/components/ui/SectionTab";
import { ProjectCard } from "./ProjectCard";

export function Work() {
  return (
    <section id="work" className="section band-2">
      <div className="wrap">
        <SectionTab tone="ice">02 / WORK</SectionTab>
        <h2 className="section-title">Work</h2>
        <div className="bento">
          <Reveal className="bento-a">
            <ProjectCard project={projects[0]} />
          </Reveal>
          <Reveal className="bento-b" index={1}>
            <ProjectCard project={projects[1]} />
          </Reveal>
          <Reveal className="bento-c" index={2}>
            <ProjectCard project={projects[2]} wide />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
