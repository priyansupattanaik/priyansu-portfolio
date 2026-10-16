"use client";

import React, { useState } from "react";
import { SectionHeader } from "@/components/ui/section-header";
import { Button } from "@/components/ui/button";
import { TextReveal } from "@/components/motion/text-reveal";
import { MANIFEST } from "@/data/content";
import { SITE } from "@/lib/site";
import { getToolIcon } from "@/components/icons";
import { Check, Copy, Download } from "lucide-react";

export function Contact() {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(MANIFEST.profile.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section id="contact" className="scroll-mt-24 py-[clamp(96px,12vw,160px)]">
      <div className="mx-auto max-w-[72rem] px-5 md:px-8 text-center">
        <SectionHeader
          index="08"
          label="Contact"
          title="Direct channels & conversations."
          className="text-left"
        />

        <div className="mx-auto max-w-3xl mt-8">
          <TextReveal
            text={SITE.ui.contactHeading}
            as="h3"
            className="text-[clamp(2.25rem,4.5vw,3.5rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-[var(--text)]"
          />

          <p className="mt-6 text-[18px] leading-[1.7] text-[var(--text-muted)] max-w-xl mx-auto">
            {SITE.ui.contactSub}
          </p>

          {/* Action buttons */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Button
              variant="primary"
              onClick={handleCopy}
              className="min-w-[180px]"
            >
              <div className="flex items-center gap-2">
                {copied ? <Check className="h-4 w-4 text-[var(--ok)]" /> : <Copy className="h-4 w-4" />}
                <span>{copied ? SITE.ui.copied : SITE.ui.copyEmail}</span>
              </div>
            </Button>

            <Button
              variant="ghost"
              onClick={() => window.open(MANIFEST.profile.resumeUrl, "_blank")}
            >
              <div className="flex items-center gap-2">
                <Download className="h-4 w-4" />
                <span>{SITE.ui.downloadResume}</span>
              </div>
            </Button>
          </div>

          {/* Direct email display */}
          <p className="mt-4 font-mono text-[13px] text-[var(--text-faint)]">
            {MANIFEST.profile.email}
          </p>

          {/* Socials row */}
          <div className="mt-8 flex items-center justify-center gap-3">
            {MANIFEST.socials.map((social) => (
              <a
                key={social.label}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.label}
                className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] border border-[var(--hairline)] text-[var(--text-muted)] transition-colors hover:border-[var(--hairline-strong)] hover:text-[var(--text)]"
              >
                {getToolIcon(social.label.toLowerCase(), "h-4 w-4")}
              </a>
            ))}
          </div>

          {/* Footer Quote blockquote */}
          {MANIFEST.footerQuote && (
            <div className="mt-24 pt-12 border-t border-[var(--hairline)]">
              <blockquote className="text-[20px] leading-relaxed text-[var(--text)] italic font-serif">
                &ldquo;{MANIFEST.footerQuote.text}&rdquo;
              </blockquote>
              <p className="mt-3 font-mono text-[12px] text-[var(--text-faint)] not-italic">
                — {MANIFEST.footerQuote.author}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
