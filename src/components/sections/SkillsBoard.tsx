"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { motion } from "motion/react";
import { skillGroups } from "@/content/skills";
import { skillLogos } from "@/lib/skillLogos";
import { SkillChip } from "@/components/ui/SkillChip";
import { SkillTile } from "@/components/ui/SkillTile";

const FILTER_SPRING = { type: "spring", stiffness: 420, damping: 34 } as const;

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

  return (
    <>
      <div className="skill-filter-bar" role="group" aria-label="Filter skill categories">
        <motion.button
          type="button"
          className="skill-filter-pill"
          aria-pressed={selected === null}
          data-active={selected === null ? "true" : "false"}
          whileTap={{ scale: 0.98 }}
          transition={FILTER_SPRING}
          onClick={() => {
            setSelected(null);
          }}
        >
          {selected === null ? (
            <motion.span
              layoutId="skill-filter-indicator"
              className="skill-filter-indicator"
              transition={FILTER_SPRING}
              aria-hidden="true"
            />
          ) : null}
          <span className="skill-filter-label">All</span>
        </motion.button>
        {groups.map((group) => {
          const active = selected === group.title;
          return (
            <motion.button
              key={group.id}
              type="button"
              className="skill-filter-pill"
              aria-pressed={active}
              data-active={active ? "true" : "false"}
              whileTap={{ scale: 0.98 }}
              transition={FILTER_SPRING}
              onClick={() => {
                setSelected((cur) => (cur === group.title ? null : group.title));
              }}
            >
              {active ? (
                <motion.span
                  layoutId="skill-filter-indicator"
                  className="skill-filter-indicator"
                  transition={FILTER_SPRING}
                  aria-hidden="true"
                />
              ) : null}
              <span className="skill-filter-label">{group.title}</span>
            </motion.button>
          );
        })}
      </div>
      <div className="split skill-grid" data-focused={selected !== null ? "true" : "false"}>
        {groups.map((group) => {
          const logos = group.items.filter((name) => skillLogos[name]);
          const chips = group.items.filter((name) => !skillLogos[name]);
          const cardState = selected === null ? undefined : selected === group.title ? "active" : "dimmed";
          return (
            <article
              key={group.id}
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
                <header className="card-bar skill-card-bar">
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
          );
        })}
      </div>
    </>
  );
}
