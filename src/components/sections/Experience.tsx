import Image from "next/image";
import { experience } from "@/content/experience";

export function Experience() {
  return (
    <section id="experience" className="section">
      <div className="wrap">
        <p className="section-kicker">02 / EXPERIENCE</p>
        <h2 className="section-title">Experience</h2>
        <article className="glass-card exp-card">
          <div className="exp-head">
            <div className="exp-org-row">
              <div className="exp-logo-wrap">
                <Image
                  className="exp-logo"
                  src={experience.logo}
                  alt={`${experience.org} logo`}
                  width={experience.logoWidth}
                  height={experience.logoHeight}
                  unoptimized
                />
              </div>
              <div>
                <h3 className="exp-org">{experience.org}</h3>
                <p className="exp-role">{experience.role}</p>
              </div>
            </div>
            <span className="mono-dates">{experience.dates}</span>
          </div>

          <ul className="exp-bullets">
            {experience.highlights.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>
      </div>
    </section>
  );
}
