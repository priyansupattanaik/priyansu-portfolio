import { useEffect, lazy, Suspense } from "react";
import Layout from "../components/Layout";
import Home from "../components/Home";

// Lazy Load Sections
const About = lazy(() => import("../components/About"));
const Skills = lazy(() => import("../components/Skills"));
const Projects = lazy(() => import("../components/Projects"));
const Experience = lazy(() => import("../components/Experience"));
const Certifications = lazy(() => import("../components/Certifications"));
const Footer = lazy(() => import("../components/Footer"));
const ScrollToTop = lazy(() => import("../components/ScrollToTop"));
const Playground = lazy(() => import("../components/Playground"));
// FIX: Restoring the AI Chatbot Widget (Terminal Feature)
const AIChatWidget = lazy(() => import("../components/AIChatWidget"));

const SectionLoader = () => (
  <div className="w-full h-24 flex items-center justify-center">
    <div className="h-1 w-24 bg-primary/10 overflow-hidden rounded-full">
      <div className="h-full bg-primary/50 animate-progress origin-left" />
    </div>
  </div>
);

const Index = () => {
  useEffect(() => {
    document.title = "Priyansu Pattanaik | Portfolio";
  }, []);

  return (
    <Layout>
      <Home />
      <Suspense fallback={<SectionLoader />}>
        <About />
        <Skills />
        <Experience />
        <Projects />
        <Certifications />
        <Playground />
        <Footer />
        <ScrollToTop />
      </Suspense>

      {/* Terminal/Chatbot Widget - Loaded independently to ensure visibility */}
      <Suspense fallback={null}>
        <AIChatWidget />
      </Suspense>
    </Layout>
  );
};

export default Index;
