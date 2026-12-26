import { certifications } from "@/content/certifications";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "@/components/motion/SectionHeading";
import { SectionTab } from "@/components/ui/SectionTab";
import { CertsControls } from "./CertsControls";

function ExternalIcon() {
  return (
    <svg viewBox="0 0 12 12" aria-hidden="true" focusable="false">
      <path d="M4 2h6v6M10 2 3 9" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Certifications() {
  return (
    <section id="certifications" className="section band">
      <svg
        className="corner-decor decor-certifications"
        data-decor=""
        data-corner=""
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 80 80"
        style={{ pointerEvents: "none", zIndex: "var(--z-base)" }}
      >
        <polygon points="40,8 74,72 6,72" fill="var(--ice)" />
      </svg>
      <div className="wrap">
        <SectionTab tone="mint">05 / CERTIFICATIONS</SectionTab>
        <div className="certs-head">
          <SectionHeading>Certifications</SectionHeading>
          <CertsControls target="certs-scroll" />
        </div>
        <Reveal anim="rise">
          <div className="certs-viewport">
          <ul
            id="certs-scroll"
            className="certs-scroll"
            aria-label="Certifications, scroll horizontally"
            tabIndex={0}
            data-lenis-prevent=""
            data-fade-left="false"
            data-fade-right="true"
          >
            {certifications.map((item) => {
              const face = (
                <>
                  <span className="lift-s" data-shadow="" aria-hidden="true" />
                  <div className={`lift-f ticket-face tone-${item.tone}`}>
                    <div className="ticket-main">
                      <h3 className="issuer">{item.issuer}</h3>
                      <p>{item.title}</p>
                      {item.verifyUrl ? (
                        <span className="cert-verify" aria-hidden="true">
                          Verify
                          <ExternalIcon />
                        </span>
                      ) : null}
                    </div>
                    <div className="ticket-stub">
                      <span className="punch punch-top" aria-hidden="true" />
                      <span className="punch punch-bottom" aria-hidden="true" />
                      <p className="ticket-date">{item.date}</p>
                    </div>
                  </div>
                </>
              );
              return (
                <li className="cert-item" key={`${item.issuer}-${item.title}`}>
                  {item.verifyUrl ? (
                    <a
                      className="lift ticket cert-card"
                      data-sh="6"
                      data-r="16"
                      href={item.verifyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${item.title}, ${item.issuer}, ${item.date}. Verify credential (opens in a new tab)`}
                    >
                      {face}
                    </a>
                  ) : (
                    <article className="lift ticket cert-card" data-sh="6" data-r="16">
                      {face}
                    </article>
                  )}
                </li>
              );
            })}
          </ul>
          <span className="certs-edge certs-edge-left" aria-hidden="true" />
          <span className="certs-edge certs-edge-right" aria-hidden="true" />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
