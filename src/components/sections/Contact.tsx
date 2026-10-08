import { CONTACT, PROFILE } from "../../data/content";
import { allowedHref } from "../../lib/links";
import Panel from "../layout/Panel";
import Button from "../ui/Button";
import CopyButton from "../ui/CopyButton";

export default function Contact() {
  const email = allowedHref(PROFILE.socials.email);
  const resume = allowedHref(PROFILE.resumeUrl);
  return (
    <Panel id="contact" title="Contact" bodyClassName="pad-contact" hold={120}>
      <div className="contact-stack">
        <p className="t-title stag-item" style={{ ["--i" as string]: 0 }}>
          {CONTACT.heading}
        </p>
        <div className="contact-email-row stag-item" style={{ ["--i" as string]: 1 }}>
          {email ? (
            <a className="contact-email" href={email}>
              {PROFILE.email}
            </a>
          ) : (
            <p className="contact-email">{PROFILE.email}</p>
          )}
          <CopyButton value={PROFILE.email} />
        </div>
        <div className="contact-actions stag-item" style={{ ["--i" as string]: 2 }}>
          {email ? <Button href={email}>Email me</Button> : null}
          {resume ? (
            <Button variant="secondary" href={resume}>
              Resume
            </Button>
          ) : null}
        </div>
      </div>
    </Panel>
  );
}
