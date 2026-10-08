import { Link } from 'react-router-dom';
import { HiArrowRight } from 'react-icons/hi';
import SectionTitle from './SectionTitle';
import ProjectCard from './ProjectCard';
import { FEATURED_CARDS, HOME_PROJECT_COUNT } from '../lib/projects';

export default function ProjectsSection() {
  return (
    <section className="project-section">
      <SectionTitle>My Projects</SectionTitle>
      {FEATURED_CARDS.slice(0, HOME_PROJECT_COUNT).map((p) => (
        <ProjectCard key={p.id} project={p} />
      ))}
      <div className="view-all-projects right-side">
        <Link to="/projects" className="view-all-btn" aria-label="More Projects">
          <span>More Projects</span>
          <HiArrowRight className="arrow-icon" />
        </Link>
      </div>
    </section>
  );
}
