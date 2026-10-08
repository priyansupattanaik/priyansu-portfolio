import { allowedHref } from "../../lib/links";
import { PROFILE } from "../../data/content";
import LocalTime from "../ui/LocalTime";

export default function Footer() {
  const github = allowedHref(PROFILE.socials.github);
  return (
    <footer className="rail screen-line-top site-footer">
      <span className="rail-y" aria-hidden="true" />
      <div className="footer-row">
        <p className="t-small">© 2026 Priyansu Pattanaik</p>
        <p className="t-meta footer-time">
          <LocalTime />
        </p>
        <div className="footer-links">
          {github ? (
            <a className="t-small" href={github} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
          ) : null}
          <a className="t-small" href="#top">
            Back to top
          </a>
        </div>
      </div>
    </footer>
  );
}
