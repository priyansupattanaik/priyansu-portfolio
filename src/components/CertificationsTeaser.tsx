import { Link } from 'react-router-dom';
import { HiArrowRight } from 'react-icons/hi';
import SectionTitle from './SectionTitle';
import { CERTIFICATIONS_SUMMARY } from '../data/content';
import './CertificationsTeaser.css';

export default function CertificationsTeaser() {
  return (
    <section className="project-section">
      <SectionTitle>Certifications</SectionTitle>
      <div className="uses-section-content">
        <span>{CERTIFICATIONS_SUMMARY}</span>
        <Link to="/certifications" className="uses-section-link">
          See certifications <HiArrowRight className="arrow-icon" />
        </Link>
      </div>
    </section>
  );
}
