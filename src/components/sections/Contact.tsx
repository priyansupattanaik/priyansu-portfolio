"use client";

import { profile } from "@/content/profile";
import { CopyButton } from "@/components/ui/CopyButton";
import { Button } from "@/components/ui/Button";
import { LocalTime } from "@/components/ui/LocalTime";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "@/components/motion/SectionHeading";
import "@/styles/motion-sections.css";

export function Contact() {
  return (
    <section id="contact" className="section band">
      <div className="wrap">
        <SectionHeading>Contact</SectionHeading>
        <Reveal anim="rise">
          <div className="contact-panel">
            <div className="contact-panel-head">
              <p className="contact-status">
                <span className="contact-status-dot" aria-hidden="true" />
                <span>{profile.availability}</span>
              </p>
              <h3 className="hello" data-nav-heading="">{"Let\u2019s talk."}</h3>
              <a className="mail-link" href={`mailto:${profile.email}`}>
                {profile.email}
              </a>
              <p className="contact-reply-cue">Usually replies within 24 hours</p>
            </div>
            <div className="contact-panel-foot">
              <div className="contact-action">
                <Button
                  href={`mailto:${profile.email}`}
                  tone="cobalt"
                  ariaLabel="Email Priyansu Pattanaik"
                >
                  Email me
                </Button>
                <CopyButton />
              </div>
              <p className="contact-local">
                <span className="contact-local-label">Local time</span>
                <LocalTime />
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
