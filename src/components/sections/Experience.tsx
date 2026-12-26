import Image from "next/image";
import { experience } from "@/content/experience";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "@/components/motion/SectionHeading";
import { Card } from "@/components/ui/Card";
import { SectionTab } from "@/components/ui/SectionTab";
import "@/styles/motion-sections.css";

export function Experience() {
  return (
    <section id="experience" className="section band">
      <div className="wrap">
        <SectionTab tone="cobalt">03 / EXPERIENCE</SectionTab>
        <SectionHeading>Experience</SectionHeading>
        <Reveal anim="pop" extrude>
          <Card className="exp-card">
            <div className="card-pad exp-row">
              <div className="exp-meta">
                <span className="exp-dates">{experience.dates}</span>
                <div className="exp-org-row">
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
              </div>
              <div className="role-copy">
                <p className="exp-role">{experience.role}</p>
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
