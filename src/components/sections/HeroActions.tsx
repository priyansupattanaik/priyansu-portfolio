"use client";

import type { MouseEvent } from "react";
import { Button } from "@/components/ui/Button";
import { DocumentIcon } from "@/components/connect/glyphs";
import { pushSectionUrl, scrollPageTo } from "@/lib/scrollPage";

/** Hero calls to action: primary View work, then Get in touch and Resume PDF. */
export function HeroActions() {
  const goToSection = (id: string) => (event: MouseEvent<HTMLButtonElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    pushSectionUrl(`/${id}`);
    scrollPageTo(target, "nav");
  };

  return (
    <div className="hero-actions">
      <div className="hero-btn hero-btn-1">
        <Button href="/work" tone="cobalt" ariaLabel="View work" onClick={goToSection("work")}>
          View work
        </Button>
      </div>
      <div className="hero-btn hero-btn-2">
        <Button href="/contact" tone="card" ariaLabel="Get in touch" onClick={goToSection("contact")}>
          Get in touch
        </Button>
      </div>
      <div className="hero-btn hero-btn-3">
        <Button
          href="/Priyansu_Pattanaik_CV.pdf"
          external
          tone="card"
          ariaLabel="Open Priyansu Pattanaik's resume PDF (opens in a new tab)"
        >
          <DocumentIcon />
          Resume PDF
        </Button>
      </div>
    </div>
  );
}
