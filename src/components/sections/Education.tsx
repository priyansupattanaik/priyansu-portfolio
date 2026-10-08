import { EDUCATION } from "../../data/content";
import Panel from "../layout/Panel";
import IconTile from "../ui/IconTile";
import IconGraduation from "../icons/IconGraduation";

const DATES: Record<string, string> = {
  "edu-pgcp": "02.2026 — 08.2026",
  "edu-btech": "2021 — 2025",
};

export default function Education() {
  return (
    <Panel id="education" title="Education" bodyClassName="pad-0" hold={60}>
      {EDUCATION.map((item, index) => (
        <div key={item.id} className="stag-item" style={{ ["--i" as string]: index }}>
          <div className="exp-org">
            <IconTile size="md">
              <IconGraduation size={20} />
            </IconTile>
            <span className="org-name">{item.degree}</span>
            <span className="t-small exp-loc">{item.location}</span>
          </div>
          <div className="exp-role">
            <span className="elbow" aria-hidden="true" />
            <p className="t-small edu-school">{item.school}</p>
            <p className="t-meta meta-row">{DATES[item.id]}</p>
          </div>
        </div>
      ))}
    </Panel>
  );
}
