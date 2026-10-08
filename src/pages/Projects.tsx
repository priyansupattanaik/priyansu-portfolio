import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { HiArrowLeft, HiArrowRight } from 'react-icons/hi';
import SectionTitle from '../components/SectionTitle';
import ProjectCard from '../components/ProjectCard';
import Footer from '../components/Footer';
import { FEATURED_CARDS, MORE_CARDS } from '../lib/projects';

export default function Projects() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div style={{ marginTop: 30 }}>
      <section className="project-section">
        <SectionTitle>My Projects</SectionTitle>
        {[...FEATURED_CARDS, ...MORE_CARDS].map((p) => (
          <ProjectCard key={p.id} project={p} />
        ))}
        <div className="view-all-projects">
          <Link to="/" className="view-all-btn">
            <HiArrowLeft className="arrow-icon" /> Back to Home
          </Link>
          <Link to="/certifications" className="view-all-btn">
            View Certifications <HiArrowRight className="arrow-icon" />
          </Link>
        </div>
      </section>
      <Footer />
    </div>
  );
}
