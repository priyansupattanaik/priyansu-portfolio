import { useEffect } from "react";
import Layout from "../components/Layout";
import Home from "../components/Home";
import About from "../components/About";
import Skills from "../components/Skills";
import Projects from "../components/Projects";
import Experience from "../components/Experience";
import Certifications from "../components/Certifications";
import Footer from "../components/Footer";
import StatusFooter from "../components/StatusFooter";
import ScrollToTop from "../components/ScrollToTop";
import Playground from "../components/Playground"; // Restored

const Index = () => {
  useEffect(() => {
    document.title = "Priyansu Pattanaik | Portfolio";
  }, []);

  return (
    <Layout>
      <Home />
      <About />
      <Skills />
      <Experience />
      <Projects />
      <Certifications />
      {/* Footers */}
      <Footer />
      <StatusFooter />
      <Playground /> {/* Restored Section */}
    </Layout>
  );
};

export default Index;
