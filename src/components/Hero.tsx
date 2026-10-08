import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import QRCode from 'qrcode';
import { BsFillArrowThroughHeartFill } from 'react-icons/bs';
import { HiQrCode, HiUser } from 'react-icons/hi2';
import { GrLocation } from 'react-icons/gr';
import { LuBriefcase, LuTimer } from 'react-icons/lu';
import { FaGithub, FaLinkedin } from 'react-icons/fa';
import { HiCheck, HiClipboardCopy, HiDocumentDownload } from 'react-icons/hi';
import avatar from '../assets/profile-image/me.jpg';
import Tooltip from './Tooltip';
import { ABOUT, BIO_HIGHLIGHTS, HERO, PROFILE } from '../data/content';
import { formatIst12, useNow } from '../lib/clock';
import { copyText } from '../lib/copy';
import './Hero.css';

function Highlighted({ text, phrase }: { text: string; phrase: string }) {
  const i = text.indexOf(phrase);
  if (i === -1) return <span>{text}</span>;
  return (
    <span>
      {text.slice(0, i)}
      <span className="bio-highlight">{phrase}</span>
      {text.slice(i + phrase.length)}
    </span>
  );
}

function MailTrayIcon() {
  return (
    <svg height="1em" width="1em" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg" style={{ marginRight: 6 }} aria-hidden="true">
      <g fill="#737373">
        <path d="M14.75 6H3.25C2.8359 6 2.5 6.3359 2.5 6.75V13.25C2.5 14.7666 3.7334 16 5.25 16H12.75C14.2666 16 15.5 14.7666 15.5 13.25V6.75C15.5 6.3359 15.1641 6 14.75 6Z" fill="#737373" opacity="0.4" />
        <path d="M2.58841 6.86181C1.73781 6.86181 0.989809 6.23921 0.858909 5.37351L0.634311 3.89061C0.490311 2.93601 1.14941 2.04251 2.10311 1.89791L14.4624 0.0288128C15.4238 -0.111287 16.3105 0.543913 16.4546 1.49801L16.6792 2.98041C16.8232 3.93501 16.1641 4.82811 15.2104 4.97261L2.85101 6.84221C2.76261 6.85541 2.67481 6.86181 2.58841 6.86181Z" fill="#737373" />
        <path d="M11.7803 11.0303L9.53029 13.2803C9.38379 13.4268 9.19189 13.5 8.99999 13.5C8.80809 13.5 8.61619 13.4268 8.46969 13.2803L6.21969 11.0303C5.92669 10.7373 5.92669 10.2627 6.21969 9.9698C6.51269 9.6769 6.98729 9.6768 7.28019 9.9698L8.24989 10.9395V8.25C8.24989 7.8359 8.58579 7.5 8.99989 7.5C9.41399 7.5 9.74989 7.8359 9.74989 8.25V10.9395L10.7196 9.9698C11.0126 9.6768 11.4872 9.6768 11.7801 9.9698C12.073 10.2628 12.0733 10.7374 11.7803 11.0303Z" fill="#737373" />
      </g>
    </svg>
  );
}

export default function Hero() {
  const [showQr, setShowQr] = useState(false);
  const [qrSrc, setQrSrc] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<number | undefined>(undefined);
  const now = useNow(1000);
  const { hms, ampm } = formatIst12(now);

  useEffect(() => {
    let alive = true;
    QRCode.toDataURL(HERO.siteUrl, { width: 300, margin: 2, color: { dark: '#0b0d0e', light: '#ffffff' } })
      .then((url) => {
        if (alive) setQrSrc(url);
      })
      .catch(() => {
        if (alive) setQrSrc(null);
      });
    return () => {
      alive = false;
      window.clearTimeout(copyTimer.current);
    };
  }, []);

  const onCopy = async () => {
    const ok = await copyText(PROFILE.email);
    if (!ok) return;
    setCopied(true);
    window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied(false), 2000);
  };

  const bio = [PROFILE.tagline, ABOUT.paragraphs[0], ABOUT.paragraphs[1]];
  const qrVisible = showQr && qrSrc !== null;

  return (
    <div className="hero-section-banner-outer">
      <div className="hero-section-profile">
        <div className="hero-section-avatar-wrapper">
          <div className="user-image hero-section-avatar">
            <img
              src={qrVisible ? (qrSrc as string) : avatar}
              alt={qrVisible ? `QR code for ${HERO.siteUrl}` : PROFILE.name}
              style={{ transition: 'opacity .3s ease', background: '#1F1F23', borderRadius: 10 }}
            />
            <button
              type="button"
              className="qr-toggle-btn"
              aria-label={qrVisible ? 'Show photo' : 'Show QR code'}
              onClick={() => setShowQr((v) => !v)}
            >
              {qrVisible ? <HiUser /> : <HiQrCode />}
            </button>
          </div>
        </div>
        <div className="hero-section-profile-info">
          <div className="hero-section-profile-main">
            <div className="hero-section-profile-name-row">
              <h1 className="hero-section-profile-name">
                {PROFILE.name}
                <span className="heart" aria-hidden="true">
                  <BsFillArrowThroughHeartFill color="red" size={18} />
                </span>
              </h1>
            </div>
            <div className="hero-section-profile-username">
              <a href={PROFILE.socials.github} target="_blank" rel="noopener noreferrer">
                {HERO.handle}
              </a>
            </div>
            <div className="hero-section-profile-status-row">
              <span className="availability-text">
                <span className="availability-dot" aria-hidden="true">●</span>
                {PROFILE.status}
              </span>
            </div>
            <div className="hero-section-profile-meta-row">
              <span className="hero-section-profile-meta">
                <LuBriefcase /> {PROFILE.role}
              </span>
              <span className="hero-section-profile-dot">•</span>
              <span className="hero-section-profile-meta">
                <GrLocation /> {HERO.location}
              </span>
              <span className="hero-section-profile-dot">•</span>
              <span className="hero-section-profile-meta">
                <LuTimer />
                <span style={{ display: 'inline-flex', alignItems: 'flex-end', marginLeft: 4 }}>
                  <span>{hms}</span>
                  <span style={{ marginLeft: 8, alignSelf: 'flex-end' }}>{ampm} IST</span>
                </span>
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="hero-section container">
        <div className="about-me">
          <div className="about-me-content">
            <ul className="about-bio">
              {bio.map((line, i) => (
                <li className="about-bio-item" key={i}>
                  <span className="about-bio-marker" />
                  <Highlighted text={line} phrase={BIO_HIGHLIGHTS[i]} />
                </li>
              ))}
            </ul>
          </div>

          <div className="hero-divider" />

          <div className="community-links">
            <a className="community-card" href={PROFILE.socials.github} target="_blank" rel="noopener noreferrer">
              <div className="community-card-left">
                <FaGithub className="community-icon" />
              </div>
              <div className="community-card-middle">
                <span className="community-name">GitHub</span>
                <span className="community-handle">{HERO.githubHandle}</span>
              </div>
              <div className="community-card-right">
                <span className="community-btn">View profile</span>
              </div>
            </a>
            <a className="community-card" href={PROFILE.socials.linkedin} target="_blank" rel="noopener noreferrer">
              <div className="community-card-left">
                <FaLinkedin className="community-icon" />
              </div>
              <div className="community-card-middle">
                <span className="community-name">LinkedIn</span>
                <span className="community-handle">{HERO.linkedinHandle}</span>
              </div>
              <div className="community-card-right">
                <span className="community-btn">Connect</span>
              </div>
            </a>
          </div>

          <div className="contact-me">
            <Tooltip text={PROFILE.email} position="top">
              <a className="contact-btn" href={`mailto:${PROFILE.email}`}>
                <MailTrayIcon />
                Email Me
              </a>
            </Tooltip>
            <span>|</span>
            <div className="contact-links">
              <Tooltip text="GitHub" position="top">
                <a className="contact-link-btn" href={PROFILE.socials.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub">
                  <span className="contact-link-icon"><FaGithub /></span>
                </a>
              </Tooltip>
              <Tooltip text="LinkedIn" position="top">
                <a className="contact-link-btn" href={PROFILE.socials.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                  <span className="contact-link-icon"><FaLinkedin /></span>
                </a>
              </Tooltip>
              <Tooltip text="Resume" position="top">
                <Link className="contact-link-btn" to="/resume" aria-label="Resume">
                  <span className="contact-link-icon"><HiDocumentDownload /></span>
                </Link>
              </Tooltip>
              <Tooltip text={copied ? 'Copied' : 'Copy email'} position="top">
                <button type="button" className="contact-link-btn" onClick={onCopy} aria-label="Copy email address">
                  <span className="contact-link-icon">{copied ? <HiCheck /> : <HiClipboardCopy />}</span>
                </button>
              </Tooltip>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
