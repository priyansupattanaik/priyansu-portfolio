import { profile } from "@/content/profile";

export function NowStrip() {
  return (
    <aside className="now-strip band" aria-label="Current focus">
      <div className="wrap now-strip-inner">
        <p className="now-strip-label">
          <span className="now-strip-dot" aria-hidden="true" />
          <span>NOW · {profile.now.date}</span>
        </p>
        <p className="now-strip-copy">
          Actively building{" "}
          <a
            className="now-strip-link"
            href={profile.now.projectUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            {profile.now.projectName}
          </a>{" "}
          — {profile.now.summary}
        </p>
      </div>
    </aside>
  );
}
