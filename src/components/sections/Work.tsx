import { projects } from "@/content/projects";
import { Scrub } from "@/components/motion/Scrub";
import { SectionHeading } from "@/components/motion/SectionHeading";
import { SectionTab } from "@/components/ui/SectionTab";
import { ProjectCard } from "./ProjectCard";

const tracks = ["media", "plain", "plain"] as const;

export function Work() {
  return (
    <section id="work" className="section band-2">
      <div className="wrap">
        <SectionTab tone="ice">02 / WORK</SectionTab>
        <SectionHeading>Work</SectionHeading>
        <div className="bento">
          <Scrub className="bento-a" track={tracks[0]}>
            <ProjectCard project={projects[0]} />
          </Scrub>
          <Scrub className="bento-b" track={tracks[1]}>
            <ProjectCard project={projects[1]} />
          </Scrub>
          <Scrub className="bento-c" track={tracks[2]}>
            <ProjectCard project={projects[2]} wide />
          </Scrub>
        </div>
      </div>
    </section>
  );
}
