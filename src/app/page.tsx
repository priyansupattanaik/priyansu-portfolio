import React from "react";
import { Hero } from "@/components/sections/hero";
import { Work } from "@/components/sections/work";
import { Experience } from "@/components/sections/experience";
import { GitHubActivity } from "@/components/sections/github-activity";
import { Stack } from "@/components/sections/stack";
import { Highlights } from "@/components/sections/highlights";
import { Contact } from "@/components/sections/contact";
import { Footer } from "@/components/layout/footer";

export default function Home() {
  return (
    <main id="main" className="relative min-h-screen">
      <Hero />
      <Work />
      <Experience />
      <GitHubActivity />
      <Stack />
      <Highlights />
      <Contact />
      <Footer />
    </main>
  );
}
