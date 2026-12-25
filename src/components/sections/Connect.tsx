"use client";

import { socials } from "@/content/socials";
import { Brand } from "@/components/connect/Brand";
import { Arrow } from "@/components/connect/glyphs";

export function Connect() {
  const links = socials.filter((s) => s.id !== "email");

  return (
    <section id="connect" className="section">
      <div className="wrap">
        <p className="section-kicker">06 / CONNECT</p>
        <h2 className="section-title">Connect</h2>
        <div className="connect-glass-grid">
          {links.map((item) => (
            <a
              key={item.id}
              className="glass-card connect-glass-row"
              href={item.href ?? "#"}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="connect-glass-icon">
                <Brand id={item.mark} />
              </span>
              <span className="connect-glass-name">{item.name}</span>
              <Arrow />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
