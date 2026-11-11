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
      <svg
        className="corner-decor decor-skills"
        data-decor=""
        data-corner=""
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 80 80"
        style={{ pointerEvents: "none", zIndex: "var(--z-base)" }}
      >
        <rect x="8" y="14" width="64" height="12" rx="4" fill="var(--mint)" stroke="var(--ink)" strokeWidth="2" />
        <rect x="8" y="34" width="64" height="12" rx="4" fill="var(--mint)" stroke="var(--ink)" strokeWidth="2" />
        <rect x="8" y="54" width="64" height="12" rx="4" fill="var(--mint)" stroke="var(--ink)" strokeWidth="2" />
      </svg>
      <div className="wrap">
        <SectionTab tone="lilac">06 / SKILLS</SectionTab>
        <SectionHeading>Skills</SectionHeading>
        <div className="split skill-grid">
          {skillGroups.map((group, index) => {
            const logos = group.items.filter((name) => skillLogos[name]);
            const chips = group.items.filter((name) => !skillLogos[name]);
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
                      {logos.length > 0 && (
                        <div className="skill-logo-grid">
                          {logos.map((name, tile) => (
                            <div key={name} data-tile="" style={{ "--tile": Math.min(tile, 12) } as CSSProperties}>
                              <SkillTile name={name} tone={group.tone} />
                            </div>
                          ))}
                        </div>
                      )}
                      {chips.length > 0 && (
                        <div className="skill-chip-row">
                          {chips.map((name, tile) => (
                            <div key={name} data-tile="" style={{ "--tile": Math.min(logos.length + tile, 12) } as CSSProperties}>
                              <SkillChip name={name} tone={group.tone} />
                            </div>
                          ))}
                        </div>
                      )}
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
