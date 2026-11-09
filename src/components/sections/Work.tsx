import { projects } from "@/content/projects";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "@/components/motion/SectionHeading";
import { SectionTab } from "@/components/ui/SectionTab";
import { ProjectCard } from "./ProjectCard";

const columns = ["bento-a", "bento-b", "bento-c"];

export function Work() {
  return (
    <section id="work" className="section band-2">
      <div className="wrap">
        <SectionTab tone="ice">02 / WORK</SectionTab>
        <SectionHeading>Work</SectionHeading>
        <div className="bento">
          {projects.map((project, index) => (
            <Reveal key={project.slug} className={columns[index]} anim="pop" i={index} extrude bar>
              <ProjectCard project={project} wide={index === 2} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
