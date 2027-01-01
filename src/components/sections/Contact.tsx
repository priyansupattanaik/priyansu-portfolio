"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { profile } from "@/content/profile";
import { CopyButton } from "@/components/ui/CopyButton";
import { ShareButton } from "@/components/ui/ShareButton";
import { ContactSheenCanvas } from "@/components/sections/ContactSheenCanvas";
import { Reveal } from "@/components/motion/Reveal";
import "@/styles/motion-sections.css";

const ContactEnvelope3D = dynamic(
  () => import("@/components/sections/ContactEnvelope3D").then((m) => m.ContactEnvelope3D),
  { ssr: false },
);

export function Contact() {
  const [sent, setSent] = useState(false);
  const [use3D, setUse3D] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleFallback = useCallback(() => {
    setWebglFailed(true);
  }, []);

  useEffect(() => {
    const desktopQuery = window.matchMedia("(min-width: 1024px)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    function syncCapability() {
      const lowEnd = document.documentElement.getAttribute("data-low-end") === "true";
      setUse3D(desktopQuery.matches && !motionQuery.matches && !lowEnd && !webglFailed);
    }

    syncCapability();
    desktopQuery.addEventListener("change", syncCapability);
    motionQuery.addEventListener("change", syncCapability);
    const attrObserver = new MutationObserver(syncCapability);
    attrObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-low-end"],
    });

    return () => {
      desktopQuery.removeEventListener("change", syncCapability);
      motionQuery.removeEventListener("change", syncCapability);
      attrObserver.disconnect();
    };
  }, [webglFailed]);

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
    <section id="contact" className="section band">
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
              <ContactSheenCanvas />
              <div className="contact-main">
                <h2 className="hello" data-nav-heading="">{"Let\u2019s talk."}</h2>
                <a className="mail-link" href={`mailto:${profile.email}`}>
                  priyansupattanaikwork<wbr />@gmail.com
                </a>
                <p className="contact-reply-cue">
                  Usually replies within 24 hours · Bhubaneswar (IST)
                </p>
                <div className="contact-action">
                  <CopyButton />
                  <ShareButton />
                </div>
              </div>
              {use3D ? (
                <ContactEnvelope3D onFallback={handleFallback} />
              ) : (
                <svg
                  className="contact-envelope"
                  data-decor=""
                  data-envelope=""
                  aria-hidden="true"
                  focusable="false"
                  viewBox="0 0 160 160"
                  fill="none"
                  style={{ pointerEvents: "none", zIndex: "var(--z-content)" }}
                >
                <defs>
                  <linearGradient id="env-cavity-grad" x1="80" y1="36" x2="80" y2="128" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="var(--paper-2)" />
                    <stop offset="100%" stopColor="var(--card)" />
                  </linearGradient>
                  <linearGradient id="env-note-grad" x1="80" y1="42" x2="80" y2="110" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="var(--elev-float, var(--white))" />
                    <stop offset="100%" stopColor="var(--card)" />
                  </linearGradient>
                  <linearGradient id="env-pocket-grad" x1="80" y1="44" x2="80" y2="128" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="var(--card)" />
                    <stop offset="100%" stopColor="var(--paper-2)" />
                  </linearGradient>
                </defs>
                <rect
                  x="12"
                  y="36"
                  width="136"
                  height="92"
                  rx="8"
                  fill="url(#env-cavity-grad)"
                  stroke="var(--ink)"
                  strokeWidth="1.35"
                />
                <g className="env-note">
                  <rect
                    x="24"
                    y="42"
                    width="112"
                    height="68"
                    rx="4"
                    fill="url(#env-note-grad)"
                    stroke="var(--ink)"
                    strokeWidth="1.25"
                  />
                  <line
                    x1="36"
                    y1="56"
                    x2="90"
                    y2="56"
                    stroke="var(--ink)"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                  <line
                    x1="36"
                    y1="68"
                    x2="112"
                    y2="68"
                    stroke="var(--ink)"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    opacity="0.85"
                  />
                  <line
                    x1="36"
                    y1="80"
                    x2="78"
                    y2="80"
                    stroke="var(--ink)"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    opacity="0.68"
                  />
                  <g className="env-seal">
                    <circle
                      cx="116"
                      cy="57.5"
                      r="8.5"
                      fill="color-mix(in srgb, var(--cobalt) 20%, transparent)"
                    />
                    <circle
                      cx="116"
                      cy="56"
                      r="7.5"
                      fill="var(--mint)"
                      stroke="var(--ink)"
                      strokeWidth="1.25"
                    />
                    <circle cx="116" cy="56" r="3" fill="var(--cobalt)" />
                    <circle cx="114.8" cy="54.8" r="0.9" fill="var(--white)" opacity="0.85" />
                  </g>
                </g>
                <path
                  className="env-pocket"
                  d="M12 44 L80 94 L148 44 L148 120 Q148 128 140 128 L20 128 Q12 128 12 120 Z"
                  fill="url(#env-pocket-grad)"
                  stroke="var(--ink)"
                  strokeWidth="1.35"
                  strokeLinejoin="round"
                />
                <path
                  className="env-fold"
                  d="M16 123 L64 82"
                  stroke="color-mix(in srgb, var(--ink) 32%, transparent)"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  strokeDasharray="3 4"
                />
                <path
                  className="env-fold"
                  d="M144 123 L96 82"
                  stroke="color-mix(in srgb, var(--ink) 32%, transparent)"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  strokeDasharray="3 4"
                />
                <g className="env-flap">
                  <path
                    d="M13 36 L80 91 L147 36 Z"
                    fill="var(--card)"
                    stroke="var(--ink)"
                    strokeWidth="1.45"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                  <path
                    d="M22 41 L80 86 L138 41"
                    stroke="color-mix(in srgb, var(--ink) 18%, transparent)"
                    strokeWidth="1"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                </g>
              </svg>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
