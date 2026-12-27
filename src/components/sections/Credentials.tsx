import Image from "next/image";
import { certifications } from "@/content/certifications";
import { education } from "@/content/education";
import { SectionHeading } from "@/components/motion/SectionHeading";
import { SectionTab } from "@/components/ui/SectionTab";
import "@/styles/motion-sections.css";

function ExternalIcon() {
  return (
    <svg viewBox="0 0 12 12" width="11" height="11" aria-hidden="true" focusable="false">
      <path
        d="M4 2h6v6M10 2 3 9"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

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
                    <p className="edu-dates">
                      <span>{item.dates}</span>
                      {index === 0 ? <span className="milestone-live-dot" aria-hidden="true" /> : null}
                    </p>
                  </div>
                  <div className="editorial-body">
                    <div className="editorial-head">
                      <Image
                        className={item.ink ? "edu-logo edu-logo-ink" : "edu-logo"}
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
                          VERIFY
                          <ExternalIcon />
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
