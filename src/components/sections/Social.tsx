import { PROFILE } from "../../data/content";
import { allowedHref } from "../../lib/links";
import Panel from "../layout/Panel";
import IconGitHub from "../icons/IconGitHub";
import IconMail from "../icons/IconMail";
import IconResume from "../icons/IconResume";
import IconButton from "../ui/IconButton";
import Button from "../ui/Button";

export default function Social() {
  const github = allowedHref(PROFILE.socials.github);
  const email = allowedHref(PROFILE.socials.email);
  const resume = allowedHref(PROFILE.resumeUrl);
  return (
    <Panel revealDelay={520} bodyClassName="pad-social">
      <div className="social-row">
        {github ? (
          <IconButton label="GitHub" href={github}>
            <IconGitHub size={16} />
          </IconButton>
        ) : null}
        {email ? (
          <IconButton label="Email" href={email}>
            <IconMail size={16} />
          </IconButton>
        ) : null}
        {resume ? (
          <IconButton label="Resume" href={resume} newTab>
            <IconResume size={16} />
          </IconButton>
        ) : null}
        <div className="social-actions">
          <Button href="#projects">View projects</Button>
          {resume ? (
            <Button variant="secondary" href={resume} download>
              Download resume
            </Button>
          ) : null}
        </div>
      </div>
    </Panel>
  );
}
