"use client";

import { useEffect, useRef, useState } from "react";
import { profile } from "@/content/profile";
import { CopyButton } from "@/components/ui/CopyButton";
import { ShareButton } from "@/components/ui/ShareButton";
import { SectionDoodles } from "@/components/ui/SectionDoodles";
import { Reveal } from "@/components/motion/Reveal";
import "@/styles/motion-sections.css";

export function Contact() {
  const [sent, setSent] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    function handleContactAction() {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      setSent(true);
      timerRef.current = setTimeout(() => {
        setSent(false);
        timerRef.current = null;
      }, 950);
    }

    window.addEventListener("carddesk:contact-action", handleContactAction);
    return () => {
      window.removeEventListener("carddesk:contact-action", handleContactAction);
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  return (
    <section id="contact" className="section band-2">
      <SectionDoodles section="contact" />
      <div className="wrap">
        <Reveal anim="pop" extrude>
          <div
            className="lift contact-card"
            data-sh="8"
            data-r="24"
            data-sent={sent ? "true" : undefined}
          >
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
                <rect
                  x="12"
                  y="36"
                  width="136"
                  height="92"
                  rx="8"
                  fill="var(--card)"
                  stroke="var(--ink)"
                  strokeWidth="2"
                />
                <g className="env-note">
                  <rect
                    x="24"
                    y="42"
                    width="112"
                    height="68"
                    rx="4"
                    fill="var(--elev-float, var(--white))"
                    stroke="var(--ink)"
                    strokeWidth="2"
                  />
                  <line
                    x1="36"
                    y1="56"
                    x2="92"
                    y2="56"
                    stroke="var(--ink)"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <line
                    x1="36"
                    y1="68"
                    x2="112"
                    y2="68"
                    stroke="var(--ink)"
                    strokeWidth="2"
                    strokeLinecap="round"
                    opacity="0.65"
                  />
                  <line
                    x1="36"
                    y1="80"
                    x2="78"
                    y2="80"
                    stroke="var(--ink)"
                    strokeWidth="2"
                    strokeLinecap="round"
                    opacity="0.45"
                  />
                  <g className="env-seal">
                    <circle
                      cx="116"
                      cy="56"
                      r="7"
                      fill="var(--mint)"
                      stroke="var(--ink)"
                      strokeWidth="2"
                    />
                    <circle cx="116" cy="56" r="2.5" fill="var(--cobalt)" />
                  </g>
                </g>
                <path
                  className="env-pocket"
                  d="M12 44 L80 94 L148 44 L148 120 Q148 128 140 128 L20 128 Q12 128 12 120 Z"
                  fill="var(--card)"
                  stroke="var(--ink)"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <path
                  className="env-fold"
                  d="M18 122 L62 82"
                  stroke="var(--ink)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeDasharray="4 4"
                />
                <path
                  className="env-fold"
                  d="M142 122 L98 82"
                  stroke="var(--ink)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeDasharray="4 4"
                />
                <g className="env-flap">
                  <path
                    d="M14 36 L80 92 L146 36 Z"
                    fill="var(--card)"
                    stroke="var(--ink)"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                </g>
              </svg>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
