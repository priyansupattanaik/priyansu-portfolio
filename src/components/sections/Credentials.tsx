import Image from "next/image";
import { certifications } from "@/content/certifications";
import { education } from "@/content/education";
import { SectionHeading } from "@/components/motion/SectionHeading";
import { SectionTab } from "@/components/ui/SectionTab";
import "@/styles/motion-sections.css";

export function Credentials() {
  return (
    <section id="credentials" className="section band-2">
      <div className="wrap">
        <SectionTab tone="ice">04 / CREDENTIALS</SectionTab>
        <SectionHeading>Credentials</SectionHeading>
        <div className="cred-grid">
          <div className="cred-col">
            <p className="cred-kicker">Education</p>
            <div className="editorial-list cred-edu-list">
              {education.map((item, index) => (
                <article key={item.school} className="editorial-row cred-edu-row">
                  <div className="editorial-date">
                    <span className="cred-edu-plate">EDU // {String(index + 1).padStart(2, "0")}</span>
                    <p className="edu-dates">
                      <span>{item.dates}</span>
                    </p>
                  </div>
                  <div className="editorial-body">
                    <div className="editorial-head">
                      <Image
                        className={item.ink ? "edu-logo edu-logo-ink" : "edu-logo edu-logo-crest"}
                        src={item.logo}
                        alt=""
                        width={item.logoWidth}
                        height={item.logoHeight}
                        unoptimized
                      />
                      <h3 className="display-sm">{item.school}</h3>
                    </div>
                    <p className="edu-program">{item.program}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className="cred-col">
            <p className="cred-kicker">Verified Certifications</p>
            <ul className="cred-cert-list" aria-label="Verified certifications">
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
      </div>
    </section>
  );
}
