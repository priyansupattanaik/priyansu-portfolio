import { experience } from "@/content/experience";
import { Scrub } from "@/components/motion/Scrub";
import { SectionHeading } from "@/components/motion/SectionHeading";
import { Card } from "@/components/ui/Card";
import { SectionTab } from "@/components/ui/SectionTab";

export function Experience() {
  return (
    <section id="experience" className="section band">
      <div className="wrap">
        <SectionTab tone="cobalt">03 / EXPERIENCE</SectionTab>
        <SectionHeading>Experience</SectionHeading>
        <Scrub>
          <Card
            header={
              <header className="card-bar" data-tone="cobalt">
                <span className="bar-dates">{experience.dates}</span>
              </header>
            }
          >
            <div className="card-pad role-block">
              <h3 className="display-sm">{experience.org}</h3>
              <p>{experience.role}</p>
              <p className="done">Completed</p>
            </div>
          </Card>
        </Scrub>
      </div>
    </section>
  );
}
