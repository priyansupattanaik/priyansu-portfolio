import { CERTIFICATIONS } from "../../data/content";
import { allowedHref } from "../../lib/links";
import Panel from "../layout/Panel";
import IconTile from "../ui/IconTile";
import IconCertificate from "../icons/IconCertificate";
import IconArrowUpRight from "../icons/IconArrowUpRight";

export default function Certifications() {
  const items = CERTIFICATIONS.map((item) => ({ ...item, href: allowedHref(item.url) })).filter((item) => item.href);
  return (
    <Panel id="certifications" title="Certifications" count={items.length} bodyClassName="pad-0" hold={180}>
      {items.map((item, index) => (
        <a
          key={item.id}
          className="more-row cert-row stag-item"
          style={{ ["--i" as string]: index }}
          href={item.href!}
          target="_blank"
          rel="noopener noreferrer"
        >
          <IconTile size="md">
            <IconCertificate size={20} />
          </IconTile>
          <span className="row-copy">
            <span className="row-name">{item.title}</span>
            <span className="row-desc">
              {item.issuer} · {item.year}
            </span>
          </span>
          <span className="ext-icon">
            <IconArrowUpRight size={16} />
          </span>
        </a>
      ))}
    </Panel>
  );
}
