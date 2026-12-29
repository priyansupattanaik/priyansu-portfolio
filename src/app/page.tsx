import { AegisNodeChapter } from "@/components/redesign/AegisNodeChapter";
import { BackgroundSection } from "@/components/redesign/BackgroundSection";
import { CareerCopilotChapter } from "@/components/redesign/CareerCopilotChapter";
import { ContactSection } from "@/components/redesign/ContactSection";
import { HeroSection } from "@/components/redesign/HeroSection";
import { PromptLabStockwiseChapters } from "@/components/redesign/PromptLabStockwiseChapters";
import { SiteFooter } from "@/components/redesign/SiteFooter";
import { VisionGuardChapter } from "@/components/redesign/VisionGuardChapter";

export default function HomePage() {
  return (
    <>
      <main id="main" tabIndex={-1}>
        <HeroSection />
        <VisionGuardChapter />
        <CareerCopilotChapter />
        <AegisNodeChapter />
        <PromptLabStockwiseChapters />
        <BackgroundSection />
        <ContactSection />
      </main>
      <SiteFooter />
    </>
  );
}
