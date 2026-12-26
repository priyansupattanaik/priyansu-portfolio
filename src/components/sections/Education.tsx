import Image from "next/image";
import { education } from "@/content/education";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "@/components/motion/SectionHeading";
import { SectionTab } from "@/components/ui/SectionTab";
import "@/styles/motion-sections.css";

const tones = ["cobalt", "ice"] as const;

export function Education() {
  return (
    <section id="education" className="section band-2">
      <div className="wrap">
        <SectionTab tone="ice">04 / EDUCATION</SectionTab>
        <SectionHeading>Education</SectionHeading>
        <div className="study-grid">
          {education.map((item, index) => (
            <Reveal key={item.school} anim="pop" i={index} extrude>
              <article className="lift edu-card" data-sh="6" data-r="16">
                <span className="lift-s" data-shadow="" aria-hidden="true" />
                <div className="lift-f card-face" data-tone={tones[index]}>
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
                      <p className="edu-dates">
                        <span>{item.dates}</span>
                        {index === 0 ? (
                          <span className="milestone-live-dot" aria-hidden="true" />
                        ) : null}
                      </p>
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
