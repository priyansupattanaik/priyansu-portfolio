import { HiExternalLink } from 'react-icons/hi';
import { FaGithub } from 'react-icons/fa';
import { LuWorkflow } from 'react-icons/lu';
import type { CardProject } from '../lib/projects';
import './ProjectCard.css';

export default function ProjectCard({ project: p }: { project: CardProject }) {
  const hasLinks = Boolean(p.live || p.code || p.architecture);
  return (
    <div className="project-card">
      {p.image ? (
        <div className="banner">
          <img src={p.image} alt={p.imageAlt} width={p.imageWidth} height={p.imageHeight} loading="lazy" />
        </div>
      ) : (
        <div className="banner banner-placeholder">
          <span className="banner-placeholder-name">{p.name}</span>
        </div>
      )}
      <div className="project-details">
        <div className="project-header-row">
          <div className="project-name">{p.name}</div>
          {hasLinks && (
            <div className="project-link-icons">
              {p.live && (
                <a className="project-pill" href={p.live} target="_blank" rel="noopener noreferrer">
                  <HiExternalLink />
                  Live
                </a>
              )}
              {p.code && (
                <a className="project-pill" href={p.code} target="_blank" rel="noopener noreferrer">
                  <FaGithub />
                  GitHub
                </a>
              )}
              {p.architecture && (
                <a className="project-pill" href={p.architecture} target="_blank" rel="noopener noreferrer">
                  <LuWorkflow />
                  Architecture
                </a>
              )}
            </div>
          )}
        </div>
        <p className="project-desc">{p.summary}</p>
        {p.bullets.length > 0 && (
          <ul className="project-bullets">
            {p.bullets.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        )}
        <span className="project-tech-label">Technologies Used:</span>
        <div className="project-tech">
          {p.tech.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
