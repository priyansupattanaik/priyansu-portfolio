import React from "react";
import Image from "next/image";
import { SectionHeader } from "@/components/ui/section-header";
import { Badge } from "@/components/ui/badge";
import { Chip } from "@/components/ui/chip";
import { ArrowLink } from "@/components/ui/arrow-link";
import { Counter } from "@/components/motion/counter";
import { ImageReveal } from "@/components/motion/image-reveal";
import { Reveal } from "@/components/motion/reveal";
import { MANIFEST } from "@/data/content";

export function Work() {
  return (
    <section id="work" className="scroll-mt-24 py-[clamp(96px,12vw,160px)] border-b border-[var(--hairline)]">
      <div className="mx-auto max-w-[72rem] px-5 md:px-8">
        <SectionHeader
          index="01"
          label="Selected Work"
          title="Evidence-grounded systems & AI engineering."
          description="A selection of high-impact retrieval, computer vision, and developer tooling architectures built with measurable outcomes."
        />

        <div className="flex flex-col gap-16 md:gap-24">
          {MANIFEST.projects.map((project, index) => {
            const isReversed = index % 2 === 1;
            const targetUrl = project.liveUrl || project.repoUrl;

            return (
              <div
                key={project.id}
                className="group relative rounded-[var(--radius-xl)] border border-[var(--hairline)] bg-[var(--surface)] p-6 md:p-8 transition-colors duration-250 hover:border-[var(--hairline-strong)]"
              >
                <div
                  className={`grid grid-cols-1 lg:grid-cols-12 gap-8 items-center ${
                    isReversed ? "lg:[&>.visual]:order-2" : ""
                  }`}
                >
                  {/* Visual: 7 cols */}
                  <div
                    className="visual lg:col-span-7 relative aspect-[16/10] overflow-hidden rounded-[var(--radius-lg)] border border-[var(--hairline)] bg-[var(--surface-2)]"
                    data-cursor-label="View"
                  >
                    <a
                      href={targetUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="absolute inset-0 z-10 block"
                      aria-label={`View ${project.name}`}
                    >
                      <ImageReveal>
                        <div className="relative aspect-[16/10] w-full overflow-hidden">
                          <Image
                            src={project.image}
                            alt={`${project.name} preview`}
                            fill
                            priority={index === 0}
                            sizes="(max-width: 1024px) 100vw, 58vw"
                            className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                          />
                          {/* Shine sweep pseudo effect */}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 -translate-x-[120%] bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-900 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-[220%]"
                          />
                        </div>
                      </ImageReveal>
                    </a>
                  </div>

                  {/* Info: 5 cols */}
                  <div className="lg:col-span-5 flex flex-col justify-between">
                    <Reveal delay={0.08}>
                      <div className="flex items-center justify-between gap-4">
                        <h3 className="font-sans text-[clamp(1.25rem,2vw,1.5rem)] font-semibold leading-[1.3] text-[var(--text)]">
                          {project.name}
                        </h3>
                        <Badge status={project.status} />
                      </div>

                      <p className="mt-3 text-[16px] leading-[1.7] text-[var(--text-muted)]">
                        {project.summary}
                      </p>
                    </Reveal>

                    {/* Metrics Row (3 counters with hairlines) */}
                    <Reveal delay={0.16}>
                      <div className="my-6 grid grid-cols-3 divide-x divide-[var(--hairline)] rounded-[var(--radius-md)] border border-[var(--hairline)] bg-[var(--surface-2)] p-3 text-center">
                        {project.metrics.map((metric, mIdx) => (
                          <div key={mIdx} className="px-2">
                            <Counter
                              value={metric.value}
                              suffix={metric.suffix}
                              className="text-[20px] md:text-[24px] text-[var(--text)]"
                            />
                            <p className="mt-1 font-mono text-[11px] leading-tight text-[var(--text-faint)]">
                              {metric.label}
                            </p>
                          </div>
                        ))}
                      </div>
                    </Reveal>

                    {/* Stack chips */}
                    <Reveal delay={0.24}>
                      <div className="flex flex-wrap gap-1.5 mb-6">
                        {project.stack.map((tech) => (
                          <Chip key={tech}>{tech}</Chip>
                        ))}
                      </div>
                    </Reveal>

                    {/* Links */}
                    <Reveal delay={0.32}>
                      <div className="flex items-center gap-6">
                        {project.liveUrl && (
                          <ArrowLink href={project.liveUrl} external>
                            Live Demo
                          </ArrowLink>
                        )}
                        {project.repoUrl && (
                          <ArrowLink href={project.repoUrl} external>
                            Source Code
                          </ArrowLink>
                        )}
                      </div>
                    </Reveal>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
