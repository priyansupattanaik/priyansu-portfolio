import { experience } from "@/content/experience";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "@/components/motion/SectionHeading";
import { Card } from "@/components/ui/Card";
import { SectionTab } from "@/components/ui/SectionTab";

export function Experience() {
  return (
    <section id="experience" className="section band">
      <div className="wrap">
        <SectionTab tone="cobalt">03 / EXPERIENCE</SectionTab>
        <SectionHeading>Experience</SectionHeading>
        <Reveal anim="pop" extrude bar>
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
              <ul className="notes">
                {experience.items.map((item, index) => (
                  <li key={item}>
                    <Reveal anim="pop" i={index} extrude>
                      <article className="lift note" data-sh="4" data-r="8">
                        <span className="lift-s" data-shadow="" aria-hidden="true" />
                        <div className="lift-f tile-face">
                          <p className="note-text">{item}</p>
                        </div>
                      </article>
                    </Reveal>
                  </li>
                ))}
              </ul>
              <p className="done">Completed</p>
            </div>
          </Card>
        </Reveal>
      </div>
    </section>
  );
}
