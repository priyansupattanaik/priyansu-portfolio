import { experience } from "@/content/experience";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "@/components/motion/SectionHeading";
import { Card } from "@/components/ui/Card";
import { SectionTab } from "@/components/ui/SectionTab";

const tones = ["mint", "ice", "lilac", "card"] as const;
const numerals = ["01", "02", "03", "04"] as const;

export function Experience() {
  return (
    <section id="experience" className="section band">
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
                      <article className="lift note" data-sh="4" data-r="8" data-exp-tile="" data-tone={tones[index]}>
                        <span className="lift-s" data-shadow="" aria-hidden="true" />
                        <div className={`lift-f tile-face tone-${tones[index]}`}>
                          <span className="note-index">{numerals[index]}</span>
                          <p className="note-text">{item}</p>
                        </div>
                      </article>
                    </Reveal>
                  </li>
                ))}
              </ul>
            </div>
          </Card>
        </Reveal>
      </div>
    </section>
  );
}
