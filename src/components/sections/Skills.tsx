import type { CSSProperties } from "react";
import { skillGroups } from "@/content/skills";
import { skillLogos } from "@/lib/skillLogos";
import { Reveal } from "@/components/motion/Reveal";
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
          {skillGroups.map((group, index) => {
            const logos = group.items.filter((name) => skillLogos[name]);
            const chips = group.items.filter((name) => !skillLogos[name]);
            const names = [...logos, ...chips];
            return (
              <Reveal key={group.id} anim="pop" i={index} extrude bar tiles>
                <article className="lift card" data-sh="6" data-r="16" data-skill-group={group.title}>
                  <span className="lift-s" data-shadow="" aria-hidden="true" />
                  <div className="lift-f card-face">
                    <header className="card-bar" data-tone={group.tone}>
                      <span className="numeral">{group.id}</span>
                      <h3 className="card-name">{group.title}</h3>
                    </header>
                    <div className="card-pad skill-body">
                      {names.map((name, tile) => (
                        <div key={name} data-tile="" style={{ "--tile": Math.min(tile, 12) } as CSSProperties}>
                          {skillLogos[name] ? <SkillTile name={name} tone={group.tone} /> : <SkillChip name={name} tone={group.tone} />}
                        </div>
                      ))}
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
