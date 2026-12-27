export function NowStrip() {
  return (
    <aside className="now-strip band" aria-label="Current focus">
      <div className="wrap now-strip-inner">
        <p className="now-strip-label">
          <span className="now-strip-dot" aria-hidden="true" />
          <span>NOW · DEC 2026</span>
        </p>
        <p className="now-strip-copy">
          Actively building{" "}
          <a
            className="now-strip-link"
            href="https://careercopilotai.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Career Copilot
          </a>{" "}
          — refining 4-pillar ATS scoring, live AI voice interviews, and skill-gap learning paths.
        </p>
      </div>
    </aside>
  );
}
