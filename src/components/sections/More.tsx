import { MORE_PROJECTS } from "../../data/content";
import { allowedHref } from "../../lib/links";
import { moreIcons } from "../icons";
import Panel from "../layout/Panel";
import IconTile from "../ui/IconTile";
import IconButton from "../ui/IconButton";
import IconArrowUpRight from "../icons/IconArrowUpRight";

export default function More() {
  return (
    <Panel title="More" count={4} bodyClassName="pad-0" hold={180}>
      {MORE_PROJECTS.map((project, index) => {
        const Icon = moreIcons[project.id];
        const links = project.links as { live?: string; code?: string };
        const live = allowedHref(links.live);
        const code = allowedHref(links.code);
        return (
          <div key={project.id} className="more-row stag-item" style={{ ["--i" as string]: index }}>
            <IconTile size="md">
              <Icon size={20} />
            </IconTile>
            <div className="row-copy">
              <p className="row-name">{project.name}</p>
              <p className="row-desc">{project.description}</p>
            </div>
            <div className="row-actions">
              {live ? (
                <IconButton label={`${project.name} live`} href={live}>
                  <IconArrowUpRight size={16} />
                </IconButton>
              ) : null}
              {code ? (
                <IconButton label={`${project.name} code`} href={code}>
                  <IconArrowUpRight size={16} />
                </IconButton>
              ) : null}
            </div>
          </div>
        );
      })}
    </Panel>
  );
}
