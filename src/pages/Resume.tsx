import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { HiArrowLeft, HiDownload } from 'react-icons/hi';
import SectionTitle from '../components/SectionTitle';
import Footer from '../components/Footer';
import { PROFILE } from '../data/content';
import { useMediaQuery } from '../lib/media';
import './Resume.css';

type PdfInfo = { pages: number; width: number; height: number };

async function readPdfInfo(url: string): Promise<PdfInfo> {
  const buf = await (await fetch(url)).arrayBuffer();
  const text = new TextDecoder('latin1').decode(buf);
  const pages = (text.match(/\/Type\s*\/Page(?!s)/g) ?? []).length || 1;
  const box = text.match(/\/MediaBox\s*\[\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*\]/);
  const width = box ? Number(box[3]) - Number(box[1]) : 612;
  const height = box ? Number(box[4]) - Number(box[2]) : 792;
  return { pages, width: width || 612, height: height || 792 };
}

export default function Resume() {
  const isMobile = useMediaQuery('(max-width: 700px)');
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [info, setInfo] = useState<PdfInfo>({ pages: 1, width: 612, height: 792 });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    let alive = true;
    readPdfInfo(PROFILE.resumeUrl)
      .then((i) => {
        if (alive) setInfo(i);
      })
      .catch(() => {
        // keep the default single US-Letter page
      });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const el = iframeRef.current;
    if (!el || isMobile) return;
    const apply = () => {
      el.style.height = `${Math.round(el.clientWidth * (info.height / info.width) * info.pages + 44)}px`;
    };
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(el);
    return () => ro.disconnect();
  }, [info, isMobile]);

  return (
    <>
      <div className="resume-layout">
        <div className="resume-container">
          <SectionTitle>/resume</SectionTitle>
          <p className="resume-description">My resume — view it inline below or download a copy.</p>
          <div className="resume-actions">
            <a className="resume-download-btn" href={PROFILE.resumeUrl} download>
              <HiDownload className="resume-download-icon" />
              Download PDF
            </a>
          </div>
          {isMobile ? (
            <div className="resume-mobile-fallback">
              <p className="resume-mobile-note">
                Inline PDF preview isn&apos;t reliable on smaller screens, so I&apos;ve swapped it for a direct link. Open or download the PDF below.
              </p>
              <a className="resume-mobile-btn" href={PROFILE.resumeUrl} target="_blank" rel="noopener noreferrer">
                View / Download PDF
              </a>
            </div>
          ) : (
            <div className="resume-viewer">
              <iframe ref={iframeRef} className="resume-iframe" src={PROFILE.resumeUrl} title={`${PROFILE.name} resume`} />
            </div>
          )}
          <div className="resume-nav">
            <Link to="/" className="resume-nav-btn">
              <HiArrowLeft className="arrow-icon" /> Back to Home
            </Link>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
