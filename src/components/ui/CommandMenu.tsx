import { useEffect } from "react";
import { Command } from "cmdk";
import { FEATURED_PROJECTS, PROFILE } from "../../data/content";
import { SECTIONS } from "../../lib/sections";
import { allowedHref } from "../../lib/links";
import { setCommandOpen, useCommandOpen } from "../../lib/command";
import { scrollToId } from "../../lib/scroll";
import { useTheme } from "../../hooks/useTheme";
import { projectIcons } from "../icons";
import IconMonogram from "../icons/IconMonogram";
import IconArrowRight from "../icons/IconArrowRight";
import IconGitHub from "../icons/IconGitHub";
import IconVisionGuard from "../icons/IconVisionGuard";
import IconBackend from "../icons/IconBackend";
import IconBriefcase from "../icons/IconBriefcase";
import IconGraduation from "../icons/IconGraduation";
import IconCertificate from "../icons/IconCertificate";
import IconMail from "../icons/IconMail";
import IconSun from "../icons/IconSun";
import IconMoon from "../icons/IconMoon";
import IconResume from "../icons/IconResume";
import IconCopy from "../icons/IconCopy";

const NAV_ICONS = {
  top: IconMonogram,
  about: IconArrowRight,
  github: IconGitHub,
  projects: IconVisionGuard,
  stack: IconBackend,
  experience: IconBriefcase,
  education: IconGraduation,
  certifications: IconCertificate,
  contact: IconMail,
} as const;

function go(id: string) {
  setCommandOpen(false);
  scrollToId(id);
}

function openHref(href: string) {
  setCommandOpen(false);
  if (href.startsWith("http")) window.open(href, "_blank", "noopener,noreferrer");
  else window.location.assign(href);
}

export default function CommandMenu() {
  const open = useCommandOpen();
  const { setChoice } = useTheme();
  const github = allowedHref(PROFILE.socials.github);
  const resume = allowedHref(PROFILE.resumeUrl);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandOpen(!open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <Command.Dialog
      open={open}
      onOpenChange={setCommandOpen}
      label="Command menu"
      vimBindings={false}
      overlayClassName="cmd-overlay"
      contentClassName="cmd-dialog"
    >
      <Command.Input placeholder="Type a command or search…" />
      <Command.List>
        <Command.Empty className="t-small">No results.</Command.Empty>
        <Command.Group heading="Navigate">
          {SECTIONS.map((section) => {
            const Icon = NAV_ICONS[section.id];
            return (
              <Command.Item key={section.id} value={section.label} onSelect={() => go(section.id)}>
                <Icon size={16} />
                {section.label}
              </Command.Item>
            );
          })}
        </Command.Group>
        <Command.Group heading="Projects">
          {FEATURED_PROJECTS.map((project) => {
            const href = allowedHref("live" in project.links ? project.links.live : undefined) ?? allowedHref(project.links.code);
            if (!href) return null;
            const Icon = projectIcons[project.icon];
            return (
              <Command.Item key={project.id} value={project.name} onSelect={() => openHref(href)}>
                <Icon size={16} />
                {project.name}
              </Command.Item>
            );
          })}
        </Command.Group>
        <Command.Group heading="Links">
          {github ? (
            <Command.Item value="GitHub profile" onSelect={() => openHref(github)}>
              <IconGitHub size={16} />
              GitHub
            </Command.Item>
          ) : null}
          {resume ? (
            <Command.Item value="Resume" onSelect={() => openHref(resume)}>
              <IconResume size={16} />
              Resume
            </Command.Item>
          ) : null}
          <Command.Item
            value="Copy email"
            onSelect={() => {
              void navigator.clipboard.writeText(PROFILE.email).catch(() => {});
              setCommandOpen(false);
            }}
          >
            <IconCopy size={16} />
            Copy email
          </Command.Item>
        </Command.Group>
        <Command.Group heading="Theme">
          <Command.Item value="Light theme" onSelect={() => { setChoice("light"); setCommandOpen(false); }}>
            <IconSun size={16} />
            Light
          </Command.Item>
          <Command.Item value="Dark theme" onSelect={() => { setChoice("dark"); setCommandOpen(false); }}>
            <IconMoon size={16} />
            Dark
          </Command.Item>
          <Command.Item value="System theme" onSelect={() => { setChoice("system"); setCommandOpen(false); }}>
            <SystemMark />
            System
          </Command.Item>
        </Command.Group>
      </Command.List>
    </Command.Dialog>
  );
}

function SystemMark() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="7.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M12 4.75a7.25 7.25 0 0 0 0 14.5Z" fill="currentColor" />
    </svg>
  );
}
