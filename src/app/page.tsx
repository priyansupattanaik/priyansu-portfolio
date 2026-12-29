import { HeroSection } from "@/components/redesign/HeroSection";
import { VisionGuardChapter } from "@/components/redesign/VisionGuardChapter";

export default function HomePage() {
  return (
    <main id="main" tabIndex={-1}>
      <HeroSection />
      <VisionGuardChapter />
    </main>
  );
}
