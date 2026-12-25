import { certifications } from "@/content/certifications";

export function Certifications() {
  return (
    <section id="certifications" className="section">
      <div className="wrap">
        <p className="section-kicker">04 / CERTIFICATIONS</p>
        <h2 className="section-title">Certifications</h2>
        <ul className="certs-grid" aria-label="Certifications">
          {certifications.map((item) => (
            <li key={`${item.issuer}-${item.title}`} className="certs-grid-item">
              {item.verifyUrl ? (
                <a
                  className="glass-card cert-glass-card cert-glass-link"
                  href={item.verifyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${item.title}, ${item.issuer}, ${item.date}. Verify credential`}
                >
                  <div className="cert-card-top">
                    <span className="cert-issuer">{item.issuer}</span>
                    <span className="mono-dates">{item.date}</span>
                  </div>
                  <h3 className="cert-title">{item.title}</h3>
                  <span className="cert-verify-link">Verify ↗</span>
                </a>
              ) : (
                <article className="glass-card cert-glass-card">
                  <div className="cert-card-top">
                    <span className="cert-issuer">{item.issuer}</span>
                    <span className="mono-dates">{item.date}</span>
                  </div>
                  <h3 className="cert-title">{item.title}</h3>
                </article>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
