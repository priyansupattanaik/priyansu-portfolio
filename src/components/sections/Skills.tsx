"use client";

import { useState } from "react";
import { skillGroups } from "@/content/skills";
import { triggerHaptic } from "@/lib/haptics";

const TAB_LABELS: Record<string, string> = {
  "ML & Computer Vision": "ML & Vision",
};

export function Skills() {
  const [activeTab, setActiveTab] = useState<string>("All");

  const tabs = ["All", ...skillGroups.map((g) => g.title)];
  const visibleGroups =
    activeTab === "All"
      ? skillGroups
      : skillGroups.filter((g) => g.title === activeTab);

  return (
    <section id="skills" className="section">
      <div className="wrap">
        <p className="section-kicker">05 / SKILLS</p>
        <h2 className="section-title">Skills</h2>

        <div className="filter-pills" role="tablist" aria-label="Filter skills by category">
          {tabs.map((tab) => {
            const label = TAB_LABELS[tab] ?? tab;
            const active = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                className={`filter-pill ${active ? "is-active" : ""}`}
                onClick={() => {
                  triggerHaptic(8);
                  setActiveTab(tab);
                }}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="skills-glass-grid">
          {visibleGroups.map((group) => (
            <article key={group.id} className="glass-card skill-glass-card">
              <div className="skill-glass-head">
                <span className="mono-num">{group.id}</span>
                <h3 className="skill-glass-title">{group.title}</h3>
              </div>
              <div className="tag-row">
                {group.items.map((item) => (
                  <span key={item} className="mono-tag skill-mono-tag">
                    {item}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
