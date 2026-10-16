import React from "react";
import { SectionHeader } from "@/components/ui/section-header";
import { Chip } from "@/components/ui/chip";
import { Counter } from "@/components/motion/counter";
import { Reveal } from "@/components/motion/reveal";
import { MANIFEST } from "@/data/content";

export function Experience() {
  return (
    <section id="experience" className="scroll-mt-24 py-[clamp(96px,12vw,160px)] border-b border-[var(--hairline)]">
      <div className="mx-auto max-w-[72rem] px-5 md:px-8">
        <SectionHeader
          index="02"
          label="Experience"
          title="Production engineering & shipping at scale."
          description="Career background in building full-stack platforms, parsing pipelines, and deploying containerized microservices."
        />

        <div className="flex flex-col">
          {MANIFEST.experience.map((exp, index) => (
            <div
              key={exp.id}
              className={`grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 py-12 ${
                index > 0 ? "border-t border-[var(--hairline)]" : ""
              }`}
            >
              {/* Left Column: 4 cols, sticky */}
              <div className="md:col-span-4">
                <div className="md:sticky md:top-28">
                  <span className="font-mono text-[13px] text-[var(--accent)] tracking-wider">
                    {exp.period}
                  </span>
                  <h3 className="mt-2 text-[clamp(1.5rem,2.5vw,2rem)] font-semibold text-[var(--text)] tracking-tight">
                    {exp.org}
                  </h3>
                  <p className="mt-1 font-mono text-[13px] text-[var(--text-faint)]">
                    {exp.location}
                  </p>
                </div>
              </div>

              {/* Right Column: 8 cols */}
              <div className="md:col-span-8 flex flex-col gap-6">
                <Reveal delay={0.05}>
                  <h4 className="text-[1.25rem] font-semibold text-[var(--text)]">
                    {exp.role}
                  </h4>
                </Reveal>

                {/* Bullets */}
                <Reveal delay={0.1}>
                  <ul className="flex flex-col gap-3">
                    {exp.bullets.map((bullet, bIdx) => (
                      <li
                        key={bIdx}
                        className="flex items-start gap-3 text-[15px] leading-relaxed text-[var(--text-muted)]"
                      >
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </Reveal>

                {/* Stats row with Counters */}
                {exp.stats && exp.stats.length > 0 && (
                  <Reveal delay={0.15}>
                    <div className="my-2 grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[var(--hairline)] rounded-[var(--radius-md)] border border-[var(--hairline)] bg-[var(--surface)] p-4 text-center">
                      {exp.stats.map((stat, sIdx) => (
                        <div key={sIdx} className="py-2 sm:py-0 px-3">
                          <Counter
                            value={stat.value}
                            suffix={stat.suffix}
                            className="text-[24px] md:text-[28px] text-[var(--text)]"
                          />
                          <p className="mt-1 font-mono text-[11px] leading-tight text-[var(--text-faint)]">
                            {stat.label}
                          </p>
                        </div>
                      ))}
                    </div>
                  </Reveal>
                )}

                {/* Stack Chips */}
                <Reveal delay={0.2}>
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {exp.stack.map((tech) => (
                      <Chip key={tech}>{tech}</Chip>
                    ))}
                  </div>
                </Reveal>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
