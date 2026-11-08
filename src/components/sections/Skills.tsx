import { skillGroups } from "@/content/skills";
import { skillLogos } from "@/lib/skillLogos";
import { Reveal } from "@/components/motion/Reveal";
import { SectionTab } from "@/components/ui/SectionTab";
import { SkillChip } from "@/components/ui/SkillChip";
import { SkillTile } from "@/components/ui/SkillTile";

export function Skills() {
  return (
    <section id="skills" className="section band-2">
      <div className="wrap">
        <SectionTab tone="lilac">06 / SKILLS</SectionTab>
        <h2 className="section-title">Skills</h2>
        <div className="split skill-grid">
          {skillGroups.map((group, index) => {
            const logos = group.items.filter((name) => skillLogos[name]);
            const chips = group.items.filter((name) => !skillLogos[name]);
            return (
              <Reveal key={group.id} index={index % 2}>
                <article className="lift card" data-sh="6" data-r="16" data-skill-group={group.title}>
                  <span className="lift-s" aria-hidden="true" />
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
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
