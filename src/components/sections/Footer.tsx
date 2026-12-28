"use client";

import { profile } from "@/content/profile";
import { socials } from "@/content/socials";
import { Brand } from "@/components/connect/Brand";
import { Reveal } from "@/components/motion/Reveal";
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
        <p className="footer-copy">© 2026 {profile.name}</p>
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
          <button type="button" className="footer-top" aria-label="Back to top" onClick={backToTop}>
            <span className="footer-top-arrow" aria-hidden="true">↑</span> TOP
          </button>
        </div>
      </Reveal>
    </footer>
  );
}
