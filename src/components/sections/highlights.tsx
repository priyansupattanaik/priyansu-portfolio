import React from "react";
import { SectionHeader } from "@/components/ui/section-header";
import { Card } from "@/components/ui/card";
import { MANIFEST } from "@/data/content";

export function Highlights() {
  return (
    <section id="highlights" className="scroll-mt-24 py-[clamp(96px,12vw,160px)] border-b border-[var(--hairline)]">
      <div className="mx-auto max-w-[72rem] px-5 md:px-8">
        <SectionHeader
          index="07"
          label="Recognition"
          title="Formal accreditations & academic grounding."
          description="Advanced computing programs, engineering degrees, and industry certifications."
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {MANIFEST.highlights.map((item) => (
            <Card
              key={item.label}
              hoverEffect={true}
              className="flex flex-col justify-between p-6"
            >
              <div>
                <span className="font-mono text-[12px] uppercase tracking-wider text-[var(--accent)] font-medium">
                  {item.label}
                </span>
                <p className="mt-3 text-[14px] leading-relaxed text-[var(--text-muted)]">
                  {item.detail}
                </p>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
