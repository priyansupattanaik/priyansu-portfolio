import Image from "next/image";
import { experience } from "@/content/experience";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "@/components/motion/SectionHeading";
import { Card } from "@/components/ui/Card";
import { SectionDoodles } from "@/components/ui/SectionDoodles";
import { SectionTab } from "@/components/ui/SectionTab";
import "@/styles/motion-sections.css";

export function Experience() {
  return (
    <section id="experience" className="section band">
      <SectionDoodles section="experience" />
      <svg
        className="corner-decor decor-experience"
        data-decor=""
        data-corner=""
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 80 80"
        style={{ pointerEvents: "none", zIndex: "var(--z-base)" }}
      >
        <circle cx="40" cy="40" r="36" fill="var(--mint)" stroke="var(--ink)" strokeWidth="2" />
        <circle cx="40" cy="40" r="8" fill="var(--ink)" />
      </svg>
      <div className="wrap">
        <SectionTab tone="cobalt">03 / EXPERIENCE</SectionTab>
        <SectionHeading>Experience</SectionHeading>
        <Reveal anim="pop" extrude bar>
          <Card
            header={
              <header className="card-bar milestone-bar" data-tone="cobalt">
                <span className="bar-dates">{experience.dates}</span>
              </header>
            }
          >
            <div className="card-pad role-block">
              <Image
                className="role-logo"
                src={experience.logo}
                alt=""
                width={experience.logoWidth}
                height={experience.logoHeight}
                unoptimized
              />
              <div className="role-copy">
                <h3 className="display-sm">{experience.org}</h3>
                <p>{experience.role}</p>
                {experience.highlights && experience.highlights.length > 0 ? (
                  <ul className="role-highlights">
                    {experience.highlights.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </div>
          </Card>
        </Reveal>
      </div>
    </section>
  );
}
