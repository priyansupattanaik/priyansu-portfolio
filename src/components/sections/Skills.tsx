import { skillGroups } from "@/content/skills";
import { SectionHeading } from "@/components/motion/SectionHeading";
import { SkillsBoard } from "./SkillsBoard";

export function Skills() {
  return (
    <section id="skills" className="section band">
      <div className="wrap">
        <SectionHeading>Skills</SectionHeading>
        <SkillsBoard groups={skillGroups} />
      </div>
    </section>
  );
}
