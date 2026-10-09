import Header from '../components/Header';
import Hero from '../components/Hero';
import Skills from '../components/Skills';
import Timeline from '../components/Timeline';
import ProjectsSection from '../components/ProjectsSection';
import CertificationsTeaser from '../components/CertificationsTeaser';
import ConnectCard from '../components/ConnectCard';
import Footer from '../components/Footer';
import { TIMELINE_EDUCATION, TIMELINE_EXPERIENCE } from '../data/content';

export default function Home() {
  return (
    <div className="home-container">
      <Header />
      <Hero />
      <Skills />
      <Timeline title="Work Experience" items={TIMELINE_EXPERIENCE} />
      <Timeline title="Education" items={TIMELINE_EDUCATION} />
      <ProjectsSection />
      <CertificationsTeaser />
      <ConnectCard />
      <Footer />
    </div>
  );
}
