import Image from "next/image";
import { education } from "@/content/education";

export function Education() {
  return (
    <section id="education" className="section">
      <div className="wrap">
        <p className="section-kicker">03 / EDUCATION</p>
        <h2 className="section-title">Education</h2>
        <div className="edu-grid">
          {education.map((item) => (
            <article key={item.school} className="glass-card edu-glass-card">
              <div className="edu-card-top">
                <div className="edu-logo-box">
                  <Image
                    className={item.ink ? "edu-logo edu-logo-invert" : "edu-logo"}
                    src={item.logo}
                    alt={`${item.school} logo`}
                    width={item.logoWidth}
                    height={item.logoHeight}
                    unoptimized
                  />
                </div>
                <span className="mono-dates">{item.dates}</span>
              </div>
              <h3 className="edu-school">{item.school}</h3>
              <p className="edu-program">{item.program}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
