import { Certifications } from "@/components/sections/Certifications";
import { Connect } from "@/components/sections/Connect";
import { Contact } from "@/components/sections/Contact";
import { Education } from "@/components/sections/Education";
import { Experience } from "@/components/sections/Experience";
import { Hero } from "@/components/sections/Hero";
import { Skills } from "@/components/sections/Skills";
import { Ticker } from "@/components/sections/Ticker";
import { Work } from "@/components/sections/Work";

export default function HomePage() {
  return (
    <main id="main-content" tabIndex={-1}>
      <Hero />
      <Ticker />
      <Work />
      <Experience />
      <Education />
      <Certifications />
      <Skills />
      <Connect />
      <Contact />
    </main>
  );
}
