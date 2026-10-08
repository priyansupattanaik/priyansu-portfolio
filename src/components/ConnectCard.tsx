import { Link } from 'react-router-dom';
import { FaEnvelope, FaGithub, FaLinkedin } from 'react-icons/fa';
import { HiDocumentDownload } from 'react-icons/hi';
import { PROFILE } from '../data/content';
import './ConnectCard.css';

export default function ConnectCard() {
  return (
    <section className="contact-me-section">
      <div className="contact-me-card">
        <h3 className="contact-me-title">Let&apos;s Connect</h3>
        <p className="contact-me-description">Feel free to reach out through any of these platforms</p>
        <div className="contact-links">
          <a className="contact-link-btn" href={`mailto:${PROFILE.email}`}>
            <span className="contact-link-icon"><FaEnvelope /></span>
            Email
          </a>
          <a className="contact-link-btn" href={PROFILE.socials.github} target="_blank" rel="noopener noreferrer">
            <span className="contact-link-icon"><FaGithub /></span>
            GitHub
          </a>
          <a className="contact-link-btn" href={PROFILE.socials.linkedin} target="_blank" rel="noopener noreferrer">
            <span className="contact-link-icon"><FaLinkedin /></span>
            LinkedIn
          </a>
          <Link className="contact-link-btn" to="/resume">
            <span className="contact-link-icon"><HiDocumentDownload /></span>
            Resume
          </Link>
        </div>
      </div>
    </section>
  );
}
