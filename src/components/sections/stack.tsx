import React from "react";
import { SectionHeader } from "@/components/ui/section-header";
import { MANIFEST } from "@/data/content";
import { getToolIcon } from "@/components/icons";

export function Stack() {
  const groups = [
    { title: "Languages", items: MANIFEST.stack.Languages || [] },
    { title: "Frameworks", items: MANIFEST.stack.Frameworks || [] },
    { title: "Tools", items: MANIFEST.stack.Tools || [] },
    { title: "Design", items: MANIFEST.stack.Design || [] },
  ];

  return (
    <section id="stack" className="scroll-mt-24 py-[clamp(96px,12vw,160px)] border-b border-[var(--hairline)]">
      <div className="mx-auto max-w-[72rem] px-5 md:px-8">
        <SectionHeader
          index="04"
          label="Toolbox"
          title="Engineered stack & production technologies."
          description="A curated toolkit prioritized for performance, type safety, low-latency inference, and scalable architectures."
        />

        <div className="flex flex-col gap-10">
          {groups.map((group) => (
            <div key={group.title}>
              {/* Group Header */}
              <h4 className="mb-3 font-mono text-[12px] uppercase tracking-[0.14em] text-[var(--accent)]">
                {group.title}
              </h4>

              {/* Lined Grid Cells */}
              <div className="grid grid-cols-2 md:grid-cols-4 rounded-[var(--radius-lg)] overflow-hidden border border-[var(--hairline)]">
                {group.items.map((item, idx) => (
                  <div
                    key={item.name}
                    className={`group flex h-14 items-center gap-3 px-5 transition-colors duration-200 hover:bg-[var(--surface-2)] bg-[var(--surface)] ${
                      idx % 2 === 0 ? "border-r border-[var(--hairline)]" : ""
                    } ${
                      idx % 4 !== 3 ? "md:border-r md:border-[var(--hairline)]" : "md:border-r-0"
                    } ${
                      idx >= 2 ? "border-t border-[var(--hairline)] md:border-t-0" : ""
                    }`}
                  >
                    <span className="text-[var(--text-muted)] transition-colors duration-200 group-hover:text-[var(--accent)]">
                      {getToolIcon(item.icon, "h-[18px] w-[18px]")}
                    </span>
                    <span className="font-sans text-[14px] font-medium text-[var(--text)]">
                      {item.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
