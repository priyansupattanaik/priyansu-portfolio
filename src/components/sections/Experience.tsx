import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { E_DRAWER } from "../../lib/motion";
import { EXPERIENCE } from "../../data/content";
import Panel from "../layout/Panel";
import IconTile from "../ui/IconTile";
import IconButton from "../ui/IconButton";
import Pill from "../ui/Pill";
import IconBriefcase from "../icons/IconBriefcase";
import IconSpark from "../icons/IconSpark";
import IconChevronDown from "../icons/IconChevronDown";

const TAGS = ["React", "Node.js", "SQL", "AWS", "RBAC"];

export default function Experience() {
  const job = EXPERIENCE[0];
  const [open, setOpen] = useState(true);
  const reduced = useReducedMotion() === true;
  return (
    <Panel id="experience" title="Experience" bodyClassName="pad-0">
      <div className="exp-org">
        <IconTile size="md">
          <IconBriefcase size={20} />
        </IconTile>
        <span className="org-name">{job.org}</span>
        <span className="t-small exp-loc">{job.location}</span>
      </div>
      <div className="exp-role">
        <span className="elbow" aria-hidden="true" />
        <div className="exp-role-head">
          <IconTile>
            <IconSpark size={16} />
          </IconTile>
          <span className="role-name">{job.role}</span>
          <IconButton
            size={24}
            label={open ? "Collapse role" : "Expand role"}
            expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            <span className={open ? "chevron is-open" : "chevron"}>
              <IconChevronDown size={14} />
            </span>
          </IconButton>
        </div>
        <motion.div
          initial={false}
          animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
          transition={reduced ? { duration: 0.2 } : { duration: 0.26, ease: E_DRAWER }}
          style={{ overflow: "hidden" }}
        >
          <p className="t-meta meta-row">
            <span>Internship</span>
            <span className="meta-bar" aria-hidden="true" />
            <span>08.2024 — 04.2025</span>
          </p>
          <ul className="dot-list" style={{ marginTop: 12 }}>
            {job.bullets.map((bullet) => (
              <li key={bullet} className="t-body">
                {bullet}
              </li>
            ))}
          </ul>
          <div className="pill-row" style={{ marginTop: 12 }}>
            {TAGS.map((tag) => (
              <Pill key={tag}>{tag}</Pill>
            ))}
          </div>
        </motion.div>
      </div>
    </Panel>
  );
}
