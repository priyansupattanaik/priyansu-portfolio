import { profile } from "@/content/profile";
import { CopyButton } from "@/components/ui/CopyButton";
import { ShareButton } from "@/components/ui/ShareButton";
import { SectionDoodles } from "@/components/ui/SectionDoodles";
import { Reveal } from "@/components/motion/Reveal";

export function Contact() {
  return (
    <section id="contact" className="section band-2">
      <SectionDoodles section="contact" />
      <div className="wrap">
        <Reveal anim="pop" extrude>
          <div className="lift contact-card" data-sh="8" data-r="24">
            <span className="lift-s" data-shadow="" aria-hidden="true" />
            <div className="lift-f contact-face">
              <div className="contact-main">
                <h2 className="hello" data-nav-heading="">Say hello.</h2>
                <a className="mail-link" href={`mailto:${profile.email}`}>
                  priyansupattanaikwork<wbr />@gmail.com
                </a>
                <div className="contact-action">
                  <CopyButton />
                  <ShareButton />
                </div>
              </div>
              <svg
                className="contact-envelope"
                data-decor=""
                data-envelope=""
                aria-hidden="true"
                focusable="false"
                viewBox="0 0 160 160"
                fill="none"
                style={{ pointerEvents: "none", zIndex: "var(--z-base)" }}
              >
                <rect x="12" y="32" width="136" height="96" rx="8" fill="var(--card)" />
                <path d="M16 36 L80 92 L144 36" stroke="var(--ink)" strokeWidth="3" strokeLinecap="round" />
                <path d="M16 124 L60 82" stroke="var(--ink)" strokeWidth="2" strokeLinecap="round" strokeDasharray="4 4" />
                <path d="M144 124 L100 82" stroke="var(--ink)" strokeWidth="2" strokeLinecap="round" strokeDasharray="4 4" />
              </svg>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
