"use client";

import { usePortfolioMode } from "@/components/mode/PortfolioModeProvider";
import { Certifications } from "@/components/sections/Certifications";
import { Connect } from "@/components/sections/Connect";
import { Contact } from "@/components/sections/Contact";
import { DesignerShell } from "@/components/sections/DesignerShell";
import { Education } from "@/components/sections/Education";
import { Experience } from "@/components/sections/Experience";
import { Hero } from "@/components/sections/Hero";
import { Skills } from "@/components/sections/Skills";
import { Work } from "@/components/sections/Work";

export default function HomePage() {
  const { mode } = usePortfolioMode();

  return (
    <main id="main" tabIndex={-1}>
      <Hero />
      {mode === "designer" ? (
        <DesignerShell />
      ) : (
        <>
          <Work />
          <Experience />
          <Education />
          <Certifications />
          <Skills />
          <Connect />
        </>
      )}
      <Contact />
    </main>
  );
}
