import { motion, useReducedMotion } from "framer-motion";
import type { FEATURED_PROJECTS } from "../../data/content";
import { allowedHref } from "../../lib/links";
import IconQuickDesk from "../icons/IconQuickDesk";
import IconArrowUpRight from "../icons/IconArrowUpRight";

type Project = (typeof FEATURED_PROJECTS)[number];

const FOOTER = [
  { key: "live", label: "Live link" },
  { key: "code", label: "GitHub" },
  { key: "architecture", label: "Architecture" },
] as const;

export default function ProjectCard({ project, featured }: { project: Project; featured?: boolean }) {
  const reduced = useReducedMotion() === true;
  const links = project.links as { live?: string; code?: string; architecture?: string };
  const live = allowedHref(links.live);
  const items = FOOTER.map((item) => ({ ...item, href: allowedHref(links[item.key]) })).filter((item) => item.href);
  const pills = project.stack.split("·").map((part) => part.trim()).filter(Boolean);

  return (
    <motion.article
      className={featured ? "project-card is-featured" : "project-card"}
      whileHover={reduced ? undefined : { y: -2 }}
      transition={{ type: "spring", stiffness: 400, damping: 17 }}
    >
      <div className={project.image ? "card-media" : "card-media dot-media"}>
        {project.image ? (
          <img
            src={project.image}
            alt={project.imageAlt}
            width={project.imageWidth}
            height={project.imageHeight}
            loading={featured ? "eager" : "lazy"}
            decoding="async"
          />
        ) : (
          <IconQuickDesk size={56} />
        )}
      </div>
      <div className="card-info">
        <div className="card-title-row">
          <h3 className="t-card">{project.name}</h3>
          {live ? (
            <span className="live-status">
              <span className="live-dot" aria-hidden="true" />
              <span className="t-meta">Live</span>
            </span>
          ) : null}
        </div>
        {featured ? (
          <>
            <p className="t-small">{project.summary}</p>
            <ul className="dot-list">
              {project.bullets.map((bullet) => (
                <li key={bullet} className="t-small">
                  {bullet}
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="t-small clamp-2">{project.summary}</p>
        )}
        <div className="pill-row">
          {pills.map((pill) => (
            <span key={pill} className="pill t-meta">
              {pill}
            </span>
          ))}
        </div>
      </div>
      {items.length > 0 ? (
        <div className="card-foot">
          {items.map((item) => {
            const external = item.href!.startsWith("http");
            return (
              <a
                key={item.key}
                className="t-small"
                href={item.href!}
                target={external ? "_blank" : undefined}
                rel={external ? "noopener noreferrer" : undefined}
              >
                {item.label}
                <span className="ext-icon">
                  <IconArrowUpRight size={14} />
                </span>
              </a>
            );
          })}
        </div>
      ) : null}
    </motion.article>
  );
}
