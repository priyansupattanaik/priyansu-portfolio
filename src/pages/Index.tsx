import { lazy, Suspense } from "react";
import Layout from "../components/Layout";
import Hero from "../components/Hero";

const Work = lazy(() => import("../components/Work"));
const Experience = lazy(() => import("../components/Experience"));
const About = lazy(() => import("../components/About"));
const Footer = lazy(() => import("../components/Footer"));

const SectionLoader = () => (
  <div className="py-12 flex justify-center">
    <div className="h-0.5 w-16 bg-[#E7E7E5]" />
  </div>
);

const Index = () => (
  <Layout>
    <Hero />
    <Suspense fallback={<SectionLoader />}>
      <Work />
      <Experience />
      <About />
      <Footer />
    </Suspense>
  </Layout>
);

export default Index;
