import type { ReactNode } from 'react';
import './SectionTitle.css';

export default function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <h2 className="card-title">
      <span className="corner top left" />
      <span className="corner top right" />
      <span className="corner bottom left" />
      <span className="corner bottom right" />
      {children}
    </h2>
  );
}
