import { ABOUT, PROFILE } from "../../data/content";
import { allowedHref } from "../../lib/links";
import Panel from "../layout/Panel";
import IconMail from "../icons/IconMail";
import IconGitHub from "../icons/IconGitHub";

export default function About() {
  const email = allowedHref(PROFILE.socials.email);
  const github = allowedHref(PROFILE.socials.github);
  return (
    <Panel id="about" title="About" hold={120}>
      <ul className="dot-list">
        {ABOUT.paragraphs.map((paragraph, index) => (
          <li key={paragraph} className="t-body stag-item" style={{ ["--i" as string]: index }}>
            {paragraph}
          </li>
        ))}
        <li className="t-body stag-item" style={{ ["--i" as string]: ABOUT.paragraphs.length }}>
          Reach me via{" "}
          {email ? (
            <a className="link-inline" href={email}>
              <IconMail size={14} />
              email
            </a>
          ) : (
            "email"
          )}
          , LinkedIn, and see my code on{" "}
          {github ? (
            <a className="link-inline" href={github} target="_blank" rel="noopener noreferrer">
              <IconGitHub size={14} />
              GitHub
            </a>
          ) : (
            "GitHub"
          )}
          .
        </li>
      </ul>
    </Panel>
  );
}
