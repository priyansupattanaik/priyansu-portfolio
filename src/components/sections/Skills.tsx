import { skillGroups } from "@/content/skills";
import { SectionHeading } from "@/components/motion/SectionHeading";
import { SectionTab } from "@/components/ui/SectionTab";
import { SkillsBoard } from "./SkillsBoard";

export function Skills() {
  return (
    <section id="skills" className="section band-2">
      <div className="wrap">
        <SectionTab tone="cobalt">06 / SKILLS</SectionTab>
        <SectionHeading>Skills</SectionHeading>
        <SkillsBoard groups={skillGroups} />
      </div>
    </section>
  );
}
