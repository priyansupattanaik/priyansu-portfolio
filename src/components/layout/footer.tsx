"use client";

import React from "react";
import { useLenisContext } from "./lenis-provider";
import { useLocalTime } from "@/hooks/use-local-time";
import { MANIFEST } from "@/data/content";
import { getToolIcon } from "@/components/icons";

export function Footer() {
  const { scrollTo } = useLenisContext();
  const localTime = useLocalTime(MANIFEST.profile.timezone);
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-[var(--hairline)] py-10 bg-[var(--surface)] text-[var(--text-muted)]">
      <div className="mx-auto max-w-[72rem] px-5 md:px-8 flex flex-col gap-8">
        {/* Row 1: Copyright, Stack sign-off, Socials */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 font-mono text-[13px]">
          <div>
            © {currentYear} {MANIFEST.profile.name}. All rights reserved.
          </div>

          <div className="text-[var(--text-faint)]">
            Built with intent: <span className="text-[var(--text)]">Next.js</span> · <span className="text-[var(--text)]">Motion</span> · <span className="text-[var(--text)]">Lenis</span>
          </div>

          <div className="flex items-center gap-3">
            {MANIFEST.socials.map((social) => (
              <a
                key={social.label}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.label}
                className="text-[var(--text-muted)] transition-colors hover:text-[var(--accent)]"
              >
                {getToolIcon(social.label.toLowerCase(), "h-4 w-4")}
              </a>
            ))}
          </div>
        </div>

        {/* Row 2: Metadata (chanhdai transparency pattern) */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--hairline)] pt-6 font-mono text-[11px] text-[var(--text-faint)]">
          <div className="flex flex-wrap items-center gap-3">
            <span>build {process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA?.slice(0, 7) || "v1.0.0"}</span>
            <span>·</span>
            <span>next@15.2.4</span>
            <span>·</span>
            <span>Deployed on Vercel</span>
            <span>·</span>
            <span>{localTime ? `${localTime} IST` : "Asia/Kolkata"}</span>
            <span>·</span>
            <a href="/llms.txt" target="_blank" className="hover:text-[var(--text)] underline decoration-[var(--hairline-strong)]">
              llms.txt
            </a>
          </div>

          {/* Row 3: Back to top */}
          <div>
            <button
              type="button"
              onClick={() => scrollTo(0)}
              className="group inline-flex items-center gap-1 transition-colors hover:text-[var(--text)] cursor-pointer"
            >
              <span>Back to top</span>
              <span className="transition-transform group-hover:-translate-y-0.5">↑</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
