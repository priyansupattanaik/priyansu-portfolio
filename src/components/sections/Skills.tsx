import { skillGroups } from "@/content/skills";
import { skillLogos } from "@/lib/skillLogos";
import { Scrub } from "@/components/motion/Scrub";
import { SectionHeading } from "@/components/motion/SectionHeading";
import { SectionTab } from "@/components/ui/SectionTab";
import { SkillChip } from "@/components/ui/SkillChip";
import { SkillTile } from "@/components/ui/SkillTile";

export function Skills() {
  return (
    <section id="skills" className="section band-2">
      <div className="wrap">
        <SectionTab tone="lilac">06 / SKILLS</SectionTab>
        <SectionHeading>Skills</SectionHeading>
        <div className="split skill-grid">
          {skillGroups.map((group) => {
            const logos = group.items.filter((name) => skillLogos[name]);
            const chips = group.items.filter((name) => !skillLogos[name]);
            return (
              <Scrub key={group.id} track="skills">
                <article className="lift card" data-sh="6" data-r="16" data-skill-group={group.title}>
                  <span className="lift-s" data-shadow="" aria-hidden="true" />
                  <div className="lift-f card-face">
                    <header className="card-bar" data-tone={group.tone}>
                      <span className="numeral">{group.id}</span>
                      <h3 className="card-name">{group.title}</h3>
                    </header>
                    <div className="card-pad skill-body">
                      {logos.map((name) => (
                        <SkillTile key={name} name={name} tone={group.tone} />
                      ))}
                      {chips.map((name) => (
                        <SkillChip key={name} name={name} tone={group.tone} />
                      ))}
                    </div>
                  </div>
                </article>
              </Scrub>
            );
          })}
        </div>
      </div>
    </section>
  );
}
