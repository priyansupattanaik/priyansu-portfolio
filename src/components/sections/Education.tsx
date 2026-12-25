import Image from "next/image";
import { education } from "@/content/education";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "@/components/motion/SectionHeading";
import { SectionDoodles } from "@/components/ui/SectionDoodles";
import { SectionTab } from "@/components/ui/SectionTab";
import "@/styles/motion-sections.css";

const tones = ["lilac", "ice"] as const;

export function Education() {
  return (
    <section id="education" className="section band-2">
      <SectionDoodles section="education" />
      <svg
        className="corner-decor decor-education"
        data-decor=""
        data-corner=""
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 80 80"
        style={{ pointerEvents: "none", zIndex: "var(--z-base)" }}
      >
        <rect x="6" y="6" width="68" height="68" rx="16" fill="var(--lilac)" />
        <circle cx="40" cy="40" r="18" fill="var(--ice)" />
      </svg>
      <div className="wrap">
        <SectionTab tone="ice">04 / EDUCATION</SectionTab>
        <SectionHeading>Education</SectionHeading>
        <div className="study-grid">
          {education.map((item, index) => (
            <Reveal key={item.school} anim="pop" i={index} extrude bar>
              <article className="lift edu-card" data-sh="6" data-r="16">
                <span className="lift-s" data-shadow="" aria-hidden="true" />
                <div className="lift-f card-face">
                  <header className="card-bar milestone-bar" data-tone={tones[index]}>
                    <span className="bar-dates">{item.dates}</span>
                    {index === 0 ? (
                      <span className="milestone-live-dot" aria-hidden="true" />
                    ) : null}
                  </header>
                  <div className="card-pad edu-body">
                    <Image
                      className={item.ink ? "edu-logo edu-logo-ink" : "edu-logo"}
                      src={item.logo}
                      alt=""
                      width={item.logoWidth}
                      height={item.logoHeight}
                      unoptimized
                    />
                    <div className="edu-copy">
                      <h3 className="display-sm">{item.school}</h3>
                      <p className="edu-program">{item.program}</p>
                    </div>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
