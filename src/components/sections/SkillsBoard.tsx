"use client";

import { useState, type CSSProperties } from "react";
import { skillGroups } from "@/content/skills";
import { skillLogos } from "@/lib/skillLogos";
import { Reveal } from "@/components/motion/Reveal";
import { SkillChip } from "@/components/ui/SkillChip";
import { SkillTile } from "@/components/ui/SkillTile";

export function SkillsBoard({ groups }: { groups: typeof skillGroups }) {
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <>
      <div className="skill-filter-bar" role="group" aria-label="Filter skill categories">
        <button
          type="button"
          className="skill-filter-pill"
          aria-pressed={selected === null}
          data-active={selected === null ? "true" : "false"}
          onClick={() => setSelected(null)}
        >
          All
        </button>
        {groups.map((group) => {
          const active = selected === group.title;
          return (
            <button
              key={group.id}
              type="button"
              className="skill-filter-pill"
              aria-pressed={active}
              data-active={active ? "true" : "false"}
              onClick={() => setSelected((cur) => (cur === group.title ? null : group.title))}
            >
              {group.title}
            </button>
          );
        })}
      </div>
      <div className="split skill-grid">
        {groups.map((group, index) => {
          const logos = group.items.filter((name) => skillLogos[name]);
          const chips = group.items.filter((name) => !skillLogos[name]);
          const cardState = selected === null ? undefined : selected === group.title ? "active" : "dimmed";
          return (
            <Reveal key={group.id} anim="pop" i={index} extrude bar tiles>
              <article
                className="lift card"
                data-sh="6"
                data-r="16"
                data-skill-group={group.title}
                data-state={cardState}
              >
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
    </>
  );
}
