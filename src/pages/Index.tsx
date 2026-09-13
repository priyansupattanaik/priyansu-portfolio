import { lazy, Suspense } from "react";
import Layout from "../components/Layout";
import Home from "../components/Home";

const About = lazy(() => import("../components/About"));
const Skills = lazy(() => import("../components/Skills"));
const Projects = lazy(() => import("../components/Projects"));
const Experience = lazy(() => import("../components/Experience"));
const Education = lazy(() => import("../components/Education"));
const Certifications = lazy(() => import("../components/Certifications"));
const Footer = lazy(() => import("../components/Footer"));
const ScrollToTop = lazy(() => import("../components/ScrollToTop"));

const SectionLoader = () => (
  <div className="flex h-full min-h-[150px] w-full items-center justify-center">
    <div className="h-1 w-24 overflow-hidden rounded-full bg-primary/10">
      <div className="h-full origin-left animate-progress bg-primary/50" />
    </div>
  </div>
);

const Index = () => (
  <Layout>
    <Home />

    <Suspense fallback={<SectionLoader />}>
      <About />
      <Skills />
      <Projects />
      <Experience />
      <Education />
      <Certifications />
      <Footer />
      <ScrollToTop />
    </Suspense>
  </Layout>
);

export default Index;
