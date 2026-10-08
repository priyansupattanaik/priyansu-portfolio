import { lazy, Suspense } from 'react';
import Hero from '../components/Hero';
import Skills from '../components/Skills';
import Timeline from '../components/Timeline';
import ProjectsSection from '../components/ProjectsSection';
import CertificationsTeaser from '../components/CertificationsTeaser';
import ConnectCard from '../components/ConnectCard';
import Footer from '../components/Footer';
import { TIMELINE_EDUCATION, TIMELINE_EXPERIENCE } from '../data/content';

const GitHubCalendar = lazy(() => import('../components/GitHubCalendar'));
const AnalyticsSection = lazy(() => import('../components/AnalyticsSection'));

export default function Home() {
  return (
    <div className="home-container">
      <Hero />
      <Skills />
      <Timeline title="Work Experience" items={TIMELINE_EXPERIENCE} />
      <Timeline title="Education" items={TIMELINE_EDUCATION}>
        <Suspense fallback={null}>
          <GitHubCalendar />
        </Suspense>
      </Timeline>
      <ProjectsSection />
      <CertificationsTeaser />
      <Suspense fallback={null}>
        <AnalyticsSection />
      </Suspense>
      <ConnectCard />
      <Footer />
    </div>
  );
}
