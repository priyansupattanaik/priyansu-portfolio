import { Connect } from "@/components/sections/Connect";
import { Contact } from "@/components/sections/Contact";
import { Experience } from "@/components/sections/Experience";
import { Hero } from "@/components/sections/Hero";
import { NowStrip } from "@/components/sections/NowStrip";
import { Skills } from "@/components/sections/Skills";
import { Work } from "@/components/sections/Work";
import { Hatch } from "@/components/site/Hatch";

export default function HomePage() {
  return (
    <main id="main" tabIndex={-1}>
      <Hero />
      <Hatch />
      <Work />
      <Hatch />
      <NowStrip />
      <Hatch />
      <Experience />
      <Hatch />
      <Skills />
      <Hatch />
      <Connect />
      <Hatch />
      <Contact />
    </main>
  );
}
