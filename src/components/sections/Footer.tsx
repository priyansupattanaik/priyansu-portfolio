"use client";

import Link from "next/link";
import { profile } from "@/content/profile";
import { socials } from "@/content/socials";
import { Brand } from "@/components/connect/Brand";
import { Reveal } from "@/components/motion/Reveal";
import { LocalTime } from "@/components/ui/LocalTime";
import { pushSectionUrl, scrollPageTo } from "@/lib/scrollPage";

export function Footer() {
  const links = socials.filter((item) => item.id === "linkedin" || item.id === "github" || item.id === "email");

  const backToTop = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const behavior: ScrollBehavior = reduce ? "auto" : "smooth";
    pushSectionUrl("/");
    const hero = document.getElementById("hero");
    if (hero) scrollPageTo(hero, "nav");
    else window.scrollTo({ top: 0, behavior });
  };

  return (
    <footer className="footer band-2">
      <Reveal className="wrap footer-row" anim="fade">
        <p className="footer-copy">
          <svg
            className="footer-monogram"
            viewBox="0 0 36 18"
            width="28"
            height="14"
            fill="none"
            aria-hidden="true"
            focusable="false"
          >
            <path
              d="M3 15V4.5c0-1.6 1.4-2.5 3.4-2.5 2.4 0 3.8 1.2 3.8 3 0 2-1.8 3.2-4.6 3.2H3M15.5 15V4.5c0-1.6 1.4-2.5 3.4-2.5 2.4 0 3.8 1.2 3.8 3 0 2-1.8 3.2-4.6 3.2h-2.6M25.5 12.2c2.2-1.4 5.2-2.2 8-1.8"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>© {new Date().getFullYear()} {profile.name}</span>
          <LocalTime />
        </p>
        <div className="footer-actions">
          <nav aria-label="Footer">
            {links.map((item) =>
              item.href ? (
                <a key={item.id} className="footer-link" href={item.href} aria-label={item.name} target={item.id === "email" ? undefined : "_blank"} rel={item.id === "email" ? undefined : "noopener noreferrer"}>
                  <Brand id={item.mark} />
                </a>
              ) : null,
            )}
          </nav>
          <Link href="/widget" className="footer-top">Widget</Link>
          <Link href="/llms.txt" className="footer-top">llms.txt</Link>
          <button type="button" className="footer-top" aria-label="Back to top" onClick={backToTop}>
            <span className="footer-top-arrow" aria-hidden="true">↑</span> TOP
          </button>
        </div>
      </Reveal>
    </footer>
  );
}
