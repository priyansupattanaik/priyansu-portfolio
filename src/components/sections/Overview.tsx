import { PROFILE } from "../../data/content";
import { allowedHref } from "../../lib/links";
import Panel from "../layout/Panel";
import IconTile from "../ui/IconTile";
import IconSpark from "../icons/IconSpark";
import IconBriefcase from "../icons/IconBriefcase";
import IconGraduation from "../icons/IconGraduation";
import IconClock from "../icons/IconClock";
import IconMail from "../icons/IconMail";
import IconGlobe from "../icons/IconGlobe";
import LocalTime from "../ui/LocalTime";
import CopyButton from "../ui/CopyButton";

export default function Overview() {
  const email = allowedHref(PROFILE.socials.email);
  return (
    <Panel revealDelay={720} bodyClassName="pad-0">
      <div className="overview-grid">
        <div className="ov-col">
          <div className="ov-row">
            <IconTile>
              <IconSpark size={16} />
            </IconTile>
            <p className="ov-text">AI Engineer · LLM, RAG, computer vision</p>
          </div>
          <div className="ov-row">
            <IconTile>
              <IconBriefcase size={16} />
            </IconTile>
            <p className="ov-text">Ex-Full Stack Developer Intern @Indoplus</p>
          </div>
          <div className="ov-row">
            <IconTile>
              <IconGraduation size={16} />
            </IconTile>
            <p className="ov-text">PGCP Advanced Computing, C-DAC (2026)</p>
          </div>
        </div>
        <div className="ov-col">
          <div className="ov-row">
            <IconTile>
              <IconClock size={16} />
            </IconTile>
            <p className="ov-text">
              <LocalTime />
            </p>
          </div>
          <div className="ov-row">
            <IconTile>
              <IconMail size={16} />
            </IconTile>
            {email ? (
              <a className="ov-text" href={email}>
                {PROFILE.email}
              </a>
            ) : (
              <p className="ov-text">{PROFILE.email}</p>
            )}
            <CopyButton value={PROFILE.email} size={24} />
          </div>
          <div className="ov-row">
            <IconTile>
              <IconGlobe size={16} />
            </IconTile>
            <p className="ov-text">India</p>
          </div>
        </div>
      </div>
    </Panel>
  );
}
