"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { skillGroups } from "@/content/skills";
import { skillLogos } from "@/lib/skillLogos";
import { playTick } from "@/lib/sound";
import { Reveal } from "@/components/motion/Reveal";
import { SkillChip } from "@/components/ui/SkillChip";
import { SkillTile } from "@/components/ui/SkillTile";

export function SkillsBoard({ groups }: { groups: typeof skillGroups }) {
  const [selected, setSelected] = useState<string | null>(null);
  const cardRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    if (!selected) return;
    const card = cardRefs.current[selected];
    if (!card) return;

    const nav = document.querySelector(".nav-bar");
    const headerBottom = nav ? Math.ceil(nav.getBoundingClientRect().bottom) : 0;
    const topMargin = headerBottom + 12;
    const bottomMargin = window.innerHeight - 12;
    const rect = card.getBoundingClientRect();

    if (rect.top < topMargin || rect.bottom > bottomMargin) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      card.style.scrollMarginTop = `${topMargin}px`;
      card.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" });
    }
  }, [selected]);

  const totalSkills = groups.reduce((sum, group) => sum + group.items.length, 0);
  const focusedCount =
    selected === null
      ? totalSkills
      : (groups.find((group) => group.title === selected)?.items.length ?? 0);

  return (
    <>
      <div className="skills-telemetry" role="status" aria-live="polite">
        <span
          className="skills-telemetry-dot"
          data-filtered={selected !== null ? "true" : "false"}
          aria-hidden="true"
        />
        <span>
          {selected === null
            ? `${groups.length} CATEGORIES · ${totalSkills} SKILLS`
            : `FOCUSED: ${selected.toUpperCase()} · ${focusedCount} SKILLS`}
        </span>
      </div>
      <div className="skill-filter-bar" role="group" aria-label="Filter skill categories">
        <button
          type="button"
          className="skill-filter-pill"
          aria-pressed={selected === null}
          data-active={selected === null ? "true" : "false"}
          onClick={() => {
            playTick();
            setSelected(null);
          }}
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
              onClick={() => {
                playTick();
                setSelected((cur) => (cur === group.title ? null : group.title));
              }}
            >
              {group.title}
            </button>
          );
        })}
      </div>
      <div className="split skill-grid" data-focused={selected !== null ? "true" : "false"}>
        {groups.map((group, index) => {
          const logos = group.items.filter((name) => skillLogos[name]);
          const chips = group.items.filter((name) => !skillLogos[name]);
          const cardState = selected === null ? undefined : selected === group.title ? "active" : "dimmed";
          return (
            <Reveal key={group.id} anim="pop" i={index} extrude bar tiles>
              <article
                ref={(node) => {
                  cardRefs.current[group.title] = node;
                }}
                className="lift card skill-card"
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
