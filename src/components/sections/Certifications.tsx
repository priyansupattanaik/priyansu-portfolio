import { certifications } from "@/content/certifications";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "@/components/motion/SectionHeading";
import { SectionTab } from "@/components/ui/SectionTab";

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
        <polygon points="40,8 74,72 6,72" fill="var(--ice)" stroke="var(--ink)" strokeWidth="2" />
      </svg>
      <div className="wrap">
        <SectionTab tone="mint">05 / CERTIFICATIONS</SectionTab>
        <SectionHeading>Certifications</SectionHeading>
        <div className="certs">
          {certifications.map((item, index) => (
            <Reveal key={item.title} anim="pop" i={index} extrude>
              <article className="lift ticket" data-sh="6" data-r="16">
                <span className="lift-s" data-shadow="" aria-hidden="true" />
                <div className={`lift-f ticket-face tone-${item.tone}`}>
                  <div className="ticket-main">
                    <h3 className="issuer">{item.issuer}</h3>
                    <p>{item.title}</p>
                  </div>
                  <div className="ticket-stub">
                    <span className="punch punch-top" aria-hidden="true" />
                    <span className="punch punch-bottom" aria-hidden="true" />
                    <p className="ticket-date">{item.date}</p>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
