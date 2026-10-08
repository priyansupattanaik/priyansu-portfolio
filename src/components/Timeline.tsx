import { useState, type ReactNode } from 'react';
import { RiArrowDownSLine, RiShareBoxLine } from 'react-icons/ri';
import SectionTitle from './SectionTitle';
import type { TimelineItem } from '../data/content';
import './Timeline.css';

type Props = { title: string; items: TimelineItem[]; children?: ReactNode };

export default function Timeline({ title, items, children }: Props) {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section className="experience-section">
      <SectionTitle>{title}</SectionTitle>
      <div className="exp-timeline-container">
        <div className="exp-timeline-line" />
        {items.map((x, i) => {
          const isOpen = open === i;
          const detailsId = `exp-details-${x.id}`;
          return (
            <div className="exp-timeline-item" key={x.id}>
              <div className="exp-timeline-dot past" />
              <div className="exp-card">
                <div className="exp-header">
                  <div className="exp-header-left">
                    <div className="exp-logo" aria-hidden="true">
                      <span className="exp-logo-monogram">{x.monogram}</span>
                    </div>
                    <div className="exp-company-info">
                      <div className="exp-company-row">
                        <span className="exp-company-name">{x.company}</span>
                        <div className="exp-company-icons">
                          {x.url && (
                            <a className="exp-company-link" href={x.url} target="_blank" rel="noopener noreferrer" aria-label={`${x.company} website`}>
                              <RiShareBoxLine />
                            </a>
                          )}
                          <span className="exp-status-badge past">
                            <span className="exp-status-dot past static">●</span>
                            Completed
                          </span>
                        </div>
                      </div>
                      <div className="exp-role-text">{x.role}</div>
                    </div>
                  </div>
                  <div className="exp-header-right">
                    <div className="exp-meta">
                      <span>{x.dates}</span>
                      <span>{x.location}</span>
                    </div>
                    <button
                      type="button"
                      className="exp-expand-btn"
                      aria-expanded={isOpen}
                      aria-controls={detailsId}
                      aria-label={`${isOpen ? 'Collapse' : 'Expand'} ${x.company}`}
                      onClick={() => setOpen(isOpen ? null : i)}
                    >
                      <RiArrowDownSLine className={`exp-expand-icon${isOpen ? ' open' : ''}`} />
                    </button>
                  </div>
                </div>
                <div id={detailsId} className={`exp-details${isOpen ? ' expanded' : ''}`}>
                  {x.bullets.length > 0 ? (
                    <ul className="exp-bullets">
                      {x.bullets.map((b) => (
                        <li key={b}>{b}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="exp-bullets exp-detail-line">
                      {x.location} · {x.dates}
                    </p>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      {children}
    </section>
  );
}
