import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { HiArrowLeft, HiArrowRight, HiExternalLink } from 'react-icons/hi';
import SectionTitle from '../components/SectionTitle';
import Footer from '../components/Footer';
import { CERTIFICATIONS, TIMELINE_EDUCATION } from '../data/content';
import './Certifications.css';

export default function Certifications() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      <div className="uses-layout">
        <div className="uses-container">
          <SectionTitle>/certifications</SectionTitle>
          <p className="uses-description">Certifications and education.</p>

          <div className="uses-category">
            <h3 className="uses-category-title">Certifications</h3>
            <div className="uses-list">
              {CERTIFICATIONS.map((c) => (
                <div className="uses-item" key={c.id}>
                  <span className="uses-item-label">
                    {c.issuer} · {c.year}
                  </span>
                  <span className="uses-item-sep">—</span>
                  <span className="uses-item-name">
                    <a href={c.url} target="_blank" rel="noopener noreferrer">
                      {c.title}
                    </a>
                  </span>
                  <HiExternalLink className="uses-item-link-icon" aria-hidden="true" />
                </div>
              ))}
            </div>
          </div>

          <div className="uses-category">
            <h3 className="uses-category-title">Education</h3>
            <div className="uses-list">
              {TIMELINE_EDUCATION.map((e) => (
                <div className="uses-item" key={e.id}>
                  <span className="uses-item-label">{e.dates}</span>
                  <span className="uses-item-sep">—</span>
                  <span className="uses-item-name">
                    {e.company} — {e.role}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="view-all-projects">
            <Link to="/" className="view-all-btn">
              <HiArrowLeft className="arrow-icon" /> Back to Home
            </Link>
            <Link to="/projects" className="view-all-btn">
              View Projects <HiArrowRight className="arrow-icon" />
            </Link>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
