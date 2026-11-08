import { education } from "@/content/education";
import { Reveal } from "@/components/motion/Reveal";
import { SectionTab } from "@/components/ui/SectionTab";

export function Education() {
  return (
    <section id="education" className="section band-2">
      <div className="wrap">
        <SectionTab tone="ice">04 / EDUCATION</SectionTab>
        <h2 className="section-title">Education</h2>
        <ol className="edu-rail">
          {education.map((item, index) => (
            <li key={item.school} className="edu-stop">
              <Reveal index={index}>
                <article className="lift" data-sh="6" data-r="16">
                  <span className="lift-s" aria-hidden="true" />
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
