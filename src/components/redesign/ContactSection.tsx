"use client";

import { useState } from "react";
import { profile } from "@/content/profile";
import { socials } from "@/content/socials";

export function ContactSection() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const socialLinks = socials.filter((s) => s.id !== "email" && s.href);

  return (
    <section id="contact" className="light-chapter border-top-rule" aria-labelledby="contact-title">
      <div className="container grid-12">
        <div className="contact-wrap">
          <h2 id="contact-title" className="vg-subhead" style={{ marginBottom: "16px" }}>
            Contact
          </h2>
          <a className="contact-email-large" href={`mailto:${profile.email}`}>
            priyansupattanaikwork<wbr />@gmail.com
          </a>
          <div className="hero-actions" style={{ marginTop: "24px" }}>
            <button type="button" className="btn-primary" onClick={handleCopy}>
              {copied ? "Email copied" : "Copy email"}
            </button>
            <a
              className="btn-secondary"
              href="/Priyansu_Pattanaik_CV.pdf"
              target="_blank"
              rel="noopener noreferrer"
            >
              Resume (PDF)
            </a>
          </div>
          <nav className="social-row" aria-label="Social links">
            {socialLinks.map((item) => (
              <a
                key={item.id}
                className="inline-link"
                href={item.href!}
                target="_blank"
                rel="noopener noreferrer"
              >
                {item.name}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </section>
  );
}
