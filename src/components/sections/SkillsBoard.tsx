"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { skillGroups } from "@/content/skills";
import { getLenisInstance } from "@/lib/scrollPage";

const FILTER_SPRING = { type: "spring", stiffness: 460, damping: 42, mass: 0.9 } as const;

export function SkillsBoard({ groups }: { groups: typeof skillGroups }) {
  const [selected, setSelected] = useState<string | null>(null);
  const rowRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    if (!selected) return;
    const row = rowRefs.current[selected];
    if (!row) return;

    const nav = document.querySelector(".nav-bar");
    const headerBottom = nav ? Math.ceil(nav.getBoundingClientRect().bottom) : 0;
    const topMargin = headerBottom + 12;
    const bottomMargin = window.innerHeight - 12;
    const rect = row.getBoundingClientRect();

    if (rect.top < topMargin || rect.bottom > bottomMargin) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      row.style.scrollMarginTop = `${topMargin}px`;
      const lenis = getLenisInstance();
      if (lenis && !reduce) {
        lenis.scrollTo(row, { offset: -topMargin, duration: 0.65 });
      } else {
        row.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" });
      }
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
      <div className="skill-spec-table" data-focused={selected !== null ? "true" : "false"}>
        {groups.map((group, index) => {
          const rowState = selected === null ? undefined : selected === group.title ? "active" : "dimmed";
          const rowIndex = String(index + 1).padStart(2, "0");
          return (
            <div
              key={group.id}
              ref={(node) => {
                rowRefs.current[group.title] = node;
              }}
              className="skill-spec-row"
              data-skill-group={group.title}
              data-state={rowState}
            >
              {rowState === "active" ? (
                <motion.span
                  layoutId="skill-row-bar"
                  className="skill-row-bar"
                  transition={FILTER_SPRING}
                  aria-hidden="true"
                />
              ) : null}
              <div className="skill-spec-head">
                <span className="skill-spec-index">{rowIndex}</span>
                <h3 className="skill-spec-title">{group.title}</h3>
                <span className="skill-spec-count">{String(group.items.length).padStart(2, "0")}</span>
              </div>
              <p className="skill-spec-items">
                {group.items.map((name, itemIdx) => (
                  <span key={name} className="skill-spec-item">
                    {itemIdx > 0 ? (
                      <span className="skill-spec-sep" aria-hidden="true">
                        ·
                      </span>
                    ) : null}
                    <span>{name}</span>
                  </span>
                ))}
              </p>
            </div>
          );
        })}
      </div>
    </>
  );
}
