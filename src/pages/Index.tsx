import { lazy, Suspense } from "react";
import Layout from "../components/Layout";
import Home from "../components/Home";
import StackingSection from "../components/ui/StackingSection";

const About = lazy(() => import("../components/About"));
const Skills = lazy(() => import("../components/Skills"));
const Projects = lazy(() => import("../components/Projects"));
const Experience = lazy(() => import("../components/Experience"));
const Education = lazy(() => import("../components/Education"));
const Certifications = lazy(() => import("../components/Certifications"));
const Footer = lazy(() => import("../components/Footer"));

const SectionLoader = () => (
  <div className="flex h-full min-h-[150px] w-full items-center justify-center">
    <div className="h-1 w-24 overflow-hidden rounded-full bg-primary/10">
      <div className="h-full origin-left animate-progress bg-primary/50" />
    </div>
  </div>
);

const Index = () => (
  <Layout>
    <StackingSection index={0} isFirst>
      <Home />
    </StackingSection>

    <Suspense fallback={<SectionLoader />}>
      <StackingSection index={1}>
        <About />
      </StackingSection>
      <StackingSection index={2}>
        <Skills />
      </StackingSection>
      <StackingSection index={3}>
        <Projects />
      </StackingSection>
      <StackingSection index={4}>
        <Experience />
      </StackingSection>
      <StackingSection index={5}>
        <Education />
      </StackingSection>
      <StackingSection index={6}>
        <Certifications />
      </StackingSection>
      <StackingSection index={7} isLast>
        <Footer />
      </StackingSection>
    </Suspense>
  </Layout>
);

export default Index;
