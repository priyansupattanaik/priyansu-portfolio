import { SKILLS } from "../../data/content";
import { skillIcons } from "../icons";
import Panel from "../layout/Panel";
import IconTile from "../ui/IconTile";
import Pill from "../ui/Pill";

export default function Stack() {
  return (
    <Panel id="stack" title="Stack" bodyClassName="pad-0" hold={240}>
      {SKILLS.map((group, index) => {
        const Icon = skillIcons[group.icon];
        return (
          <div key={group.group} className="stack-row stag-item" style={{ ["--i" as string]: index }}>
            <div className="stack-label">
              <span className="t-meta">{String(index + 1).padStart(2, "0")}</span>
              <IconTile>
                <Icon size={16} />
              </IconTile>
              <span className="stack-name">{group.group}</span>
            </div>
            <div className="stack-pills pill-row">
              {group.items.map((item) => (
                <Pill key={item}>{item}</Pill>
              ))}
            </div>
          </div>
        );
      })}
    </Panel>
  );
}
