import { education } from "@/content/education";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "@/components/motion/SectionHeading";
import { SectionTab } from "@/components/ui/SectionTab";

export function Education() {
  return (
    <section id="education" className="section band-2">
      <div className="wrap">
        <SectionTab tone="ice">04 / EDUCATION</SectionTab>
        <SectionHeading>Education</SectionHeading>
        <ol className="edu-rail">
          {education.map((item, index) => (
            <li key={item.school} className="edu-stop">
              <Reveal anim="pop" i={index === 0 ? 0 : 2} extrude>
                <article className="lift" data-sh="6" data-r="16">
                  <span className="lift-s" data-shadow="" aria-hidden="true" />
                  <div className="lift-f edu-card">
                    <p className="edu-dates">{item.dates}</p>
                    <h3 className="display-sm">{item.school}</h3>
                    <p>{item.program}</p>
                  </div>
                </article>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
