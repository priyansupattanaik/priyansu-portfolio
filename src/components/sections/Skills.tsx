import { skillGroups } from "@/content/skills";
import { SectionHeading } from "@/components/motion/SectionHeading";
import { SectionDoodles } from "@/components/ui/SectionDoodles";
import { SectionTab } from "@/components/ui/SectionTab";
import { SkillsBoard } from "./SkillsBoard";

export function Skills() {
  return (
    <section id="skills" className="section band-2">
      <SectionDoodles section="skills" />
      <svg
        className="corner-decor decor-skills"
        data-decor=""
        data-corner=""
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 80 80"
        style={{ pointerEvents: "none", zIndex: "var(--z-base)" }}
      >
        <rect x="8" y="14" width="64" height="12" rx="4" fill="var(--mint)" />
        <rect x="8" y="34" width="64" height="12" rx="4" fill="var(--mint)" />
        <rect x="8" y="54" width="64" height="12" rx="4" fill="var(--mint)" />
      </svg>
      <div className="wrap">
        <SectionTab tone="lilac">06 / SKILLS</SectionTab>
        <SectionHeading>Skills</SectionHeading>
        <SkillsBoard groups={skillGroups} />
      </div>
    </section>
  );
}
