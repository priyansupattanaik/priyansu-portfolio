import Image from "next/image";
import { experience } from "@/content/experience";
import { SectionHeading } from "@/components/motion/SectionHeading";
import { SectionTab } from "@/components/ui/SectionTab";
import "@/styles/motion-sections.css";

export function Experience() {
  return (
    <section id="experience" className="section band">
      <div className="wrap">
        <SectionTab tone="cobalt">03 / EXPERIENCE</SectionTab>
        <SectionHeading>Experience</SectionHeading>
        <div className="editorial-list">
          <article className="editorial-row">
            <div className="editorial-date">
              <span className="exp-dates">{experience.dates}</span>
            </div>
            <div className="editorial-body">
              <span className="exp-rail-node" aria-hidden="true" />
              <div className="editorial-head">
                <Image
                  className="role-logo"
                  src={experience.logo}
                  alt=""
                  width={experience.logoWidth}
                  height={experience.logoHeight}
                  unoptimized
                />
                <h3 className="display-sm">{experience.org}</h3>
              </div>
              <p className="exp-role">{experience.role}</p>
              {experience.highlights && experience.highlights.length > 0 ? (
                <ul className="role-highlights">
                  {experience.highlights.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
