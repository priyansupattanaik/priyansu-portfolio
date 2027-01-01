import Image from "next/image";
import { getBlurDataURL } from "@/content/blurhash";
import { certifications } from "@/content/certifications";
import { education } from "@/content/education";
import { experience } from "@/content/experience";
import { SectionHeading } from "@/components/motion/SectionHeading";
import { ThreadRail } from "@/components/motion/ThreadRail";
import "@/styles/motion-sections.css";

export function Experience() {
  return (
    <section id="experience" className="section band">
      <div className="wrap">
        <SectionHeading>Background</SectionHeading>
        <div className="editorial-list">
          <ThreadRail />
          <article className="editorial-row exp-rail-item">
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
                  sizes="48px"
                  placeholder={getBlurDataURL(experience.logo) ? "blur" : undefined}
                  blurDataURL={getBlurDataURL(experience.logo)}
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

          {education.map((item) => (
            <article key={item.school} className="editorial-row cred-edu-row exp-rail-item">
              <div className="editorial-date">
                <span className="cred-edu-plate">Education</span>
                <p className="edu-dates">
                  <span>{item.dates}</span>
                </p>
              </div>
              <div className="editorial-body">
                <span className="exp-rail-node" aria-hidden="true" />
                <div className="editorial-head">
                  <Image
                    className={item.ink ? "edu-logo edu-logo-ink" : "edu-logo edu-logo-crest"}
                    src={item.logo}
                    alt=""
                    width={item.logoWidth}
                    height={item.logoHeight}
                    sizes="64px"
                    placeholder={getBlurDataURL(item.logo) ? "blur" : undefined}
                    blurDataURL={getBlurDataURL(item.logo)}
                  />
                  <h3 className="display-sm">{item.school}</h3>
                </div>
                <p className="edu-program">{item.program}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="background-certs">
          <p className="cred-kicker">Verified Certifications</p>
          <ul className="cred-cert-list cred-cert-grid" aria-label="Verified certifications">
            {certifications.map((item) => {
              const content = (
                <>
                  <div className="cred-cert-meta">
                    <span className="cred-cert-issuer">{item.issuer}</span>
                    <span className="cred-cert-date">{item.date.toUpperCase()}</span>
                  </div>
                  <div className="cred-cert-foot">
                    <h3 className="cred-cert-title">{item.title}</h3>
                    {item.verifyUrl ? (
                      <span className="cred-cert-verify" aria-hidden="true">
                        VERIFY <span className="arrow-ne">↗</span>
                      </span>
                    ) : null}
                  </div>
                </>
              );

              return (
                <li key={`${item.issuer}-${item.title}`}>
                  {item.verifyUrl ? (
                    <a
                      className="cred-cert-card"
                      href={item.verifyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${item.title}, ${item.issuer}, ${item.date}. Verify credential (opens in a new tab)`}
                    >
                      {content}
                      <span className="cred-sheen-border" aria-hidden="true" />
                    </a>
                  ) : (
                    <article className="cred-cert-card">{content}</article>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
