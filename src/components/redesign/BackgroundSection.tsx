import Image from "next/image";
import { certifications } from "@/content/certifications";
import { education } from "@/content/education";
import { experience } from "@/content/experience";
import { profile } from "@/content/profile";
import { skillGroups } from "@/content/skills";

export function BackgroundSection() {
  return (
    <section id="background" className="light-chapter border-top-rule" aria-labelledby="bg-title">
      <div className="container grid-12">
        <div className="bg-intro">
          <div className="portrait-wrap">
            <Image
              src={profile.image}
              width={480}
              height={580}
              loading="eager"
              alt="Portrait of Priyansu Pattanaik"
              sizes="(min-width: 768px) 220px, 160px"
            />
          </div>
          <div>
            <h2 id="bg-title" className="vg-subhead" style={{ marginBottom: "12px" }}>
              Background
            </h2>
            <p className="exhibit-claim-body">
              {profile.title} focused on retrieval, verification, and developer security tooling. {profile.availability}.
            </p>
          </div>
        </div>

        <div className="bg-details">
          <div className="bg-block">
            <h3 className="bg-heading">Experience</h3>
            <div className="bg-row">
              <strong>{experience.role}</strong> — {experience.org}
              <span className="bg-dates">{experience.dates}</span>
            </div>
            {experience.highlights?.map((line) => (
              <p key={line} className="exhibit-claim-body" style={{ marginTop: "6px" }}>
                {line}
              </p>
            ))}
          </div>

          <div className="bg-block">
            <h3 className="bg-heading">Education</h3>
            <ul className="bg-list">
              {education.map((item) => (
                <li key={item.school} className="bg-row">
                  <span>
                    <strong>{item.program}</strong> — {item.school}
                  </span>
                  <span className="bg-dates">{item.dates}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-block">
            <h3 className="bg-heading">Certifications</h3>
            <ul className="bg-list">
              {certifications.map((cert) => (
                <li key={cert.title} className="bg-row">
                  <span>
                    {cert.verifyUrl ? (
                      <a
                        className="inline-link"
                        style={{ minHeight: "auto" }}
                        href={cert.verifyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {cert.title}
                      </a>
                    ) : (
                      cert.title
                    )}{" "}
                    — {cert.issuer}
                  </span>
                  <span className="bg-dates">{cert.date}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-block">
            <h3 className="bg-heading">Skills</h3>
            <dl className="skills-compact">
              {skillGroups.map((group) => (
                <div key={group.id} className="skills-compact-row">
                  <dt>{group.title}</dt>
                  <dd>{group.items.join(", ")}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
