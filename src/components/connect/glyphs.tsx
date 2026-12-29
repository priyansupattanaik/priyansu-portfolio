import { marks } from "@/lib/marks";

export function Arrow() {
  return (
    <svg className="arrow" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
      <path d="M3 13 L13 3 M7 3 H13 V9" fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

export function Envelope() {
  return (
    <svg className="brand" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="6" width="18" height="12" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M4 7 L12 13 L20 7" fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

export function Calendar() {
  return (
    <svg className="glyph" viewBox="0 0 16 16" aria-hidden="true">
      <rect x="2" y="3" width="12" height="11" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M2 7 H14 M6 1.5 V4.5 M10 1.5 V4.5" fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

export function Fork() {
  return (
    <svg className="glyph" viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="4" cy="4" r="2" fill="currentColor" />
      <circle cx="12" cy="4" r="2" fill="currentColor" />
      <circle cx="8" cy="12" r="2" fill="currentColor" />
      <path d="M4 6 V8 H12 V6 M8 8 V10" fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

export function Book() {
  return (
    <svg className="glyph" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M3 3 H8 V13 H3 Z M8 3 H13 V13 H8 Z" fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

export function LinkGlyph() {
  return (
    <svg className="glyph" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M6 10 L10 6 M7 4 H12 V9" fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

export function DocumentIcon() {
  return (
    <svg className="glyph" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
      <path d="M4 2 H9 L13 6 V14 H4 Z" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M9 2 V6 H13 M6 9 H11 M6 12 H11" fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

export function GitHubMark() {
  const mark = marks.github;
  return (
    <svg className="repo-mark" viewBox={mark.viewBox} width="16" height="16" aria-hidden="true" focusable="false" dangerouslySetInnerHTML={{ __html: mark.body }} />
  );
}
