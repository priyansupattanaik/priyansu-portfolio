"use client";

import { usePortfolioMode } from "@/components/mode/PortfolioModeProvider";
import { profile } from "@/content/profile";
import { CopyButton } from "@/components/ui/CopyButton";
import { ShareButton } from "@/components/ui/ShareButton";

export function Contact() {
  const { mode } = usePortfolioMode();
  const kickerNum = mode === "designer" ? "02" : "07";

  return (
    <section id="contact" className="section">
      <div className="wrap">
        <div className="glass-card contact-glass-card">
          <p className="section-kicker">{kickerNum} / GET IN TOUCH</p>
          <h2 className="contact-hello">Say hello.</h2>
          <a className="contact-mail-link" href={`mailto:${profile.email}`}>
            {profile.email}
          </a>
          <div className="contact-actions-row">
            <CopyButton />
            <ShareButton />
          </div>
        </div>
      </div>
    </section>
  );
}
