import { NavLink } from 'react-router-dom';
import { FaGithub } from 'react-icons/fa';
import Tooltip from './Tooltip';
import { PROFILE } from '../data/content';
import './Navbar.css';

const LINKS: { label: string; to: string; end?: boolean }[] = [
  { label: 'Home', to: '/', end: true },
  { label: 'Projects', to: '/projects' },
  { label: 'Certifications', to: '/certifications' },
  { label: 'Resume', to: '/resume' },
  { label: 'Analytics', to: '/analytics' },
];

export default function Navbar() {
  return (
    <header className="navbar">
      <div className="navbar-inner">
        <nav className="navbar-links" aria-label="Primary">
          {LINKS.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) => (isActive ? 'navbar-link navbar-link-active' : 'navbar-link')}
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
        <Tooltip text="GitHub profile" position="bottom">
          <a className="navbar-star" href={PROFILE.socials.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub profile">
            <FaGithub className="navbar-star-icon" aria-hidden="true" />
            <span>GitHub</span>
          </a>
        </Tooltip>
      </div>
    </header>
  );
}
