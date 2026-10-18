'use client';

import { Command } from 'cmdk';
import {
  Copy,
  CornerDownLeft,
  FileText,
  ExternalLink as ExternalLinkIcon,
  FolderGit2,
  Hash,
  Mail,
  Moon,
  Search,
  Sun,
} from 'lucide-react';
import type { ReactNode } from 'react';

import {
  GitHubIcon,
  LinkedInIcon,
  MediumIcon,
  WellfoundIcon,
  XIcon,
} from '@/components/icons/brand-icons';
import { Kbd } from '@/components/ui/kbd';
import { SECTIONS } from '@/config/navigation';
import { projects } from '@/content/projects';
import { siteConfig } from '@/content/site';
import { useMediaQuery } from '@/hooks/use-media-query';
import { toggleTheme, useTheme } from '@/hooks/use-theme';
import { projectDomId } from '@/lib/format';
import { announce } from '@/lib/utils';

type CommandMenuProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

type MenuItemProps = {
  value: string;
  icon: ReactNode;
  label: string;
  onSelect: () => void;
};

function MenuItem({ value, icon, label, onSelect }: Readonly<MenuItemProps>) {
  return (
    <Command.Item
      value={value}
      onSelect={onSelect}
      className="group flex h-10 items-center gap-3 rounded-md px-3 text-meta text-muted-foreground data-[selected=true]:bg-surface-2 data-[selected=true]:text-foreground"
    >
      <span aria-hidden className="text-subtle-foreground">
        {icon}
      </span>
      <span className="min-w-0 flex-1 truncate">{label}</span>
      <CornerDownLeft aria-hidden className="cmdk-hint size-3 opacity-0 group-data-[selected=true]:opacity-100" />
    </Command.Item>
  );
}

export function CommandMenu({ open, onOpenChange }: Readonly<CommandMenuProps>) {
  const prefersReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const isDark = useTheme();

  function closeThen(action: () => void): void {
    onOpenChange(false);
    requestAnimationFrame(action);
  }

  function scrollToId(id: string): void {
    document.getElementById(id)?.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  }

  function handleNavigate(id: string): void {
    closeThen(() => {
      scrollToId(id);
      document.getElementById(`${id}-title`)?.focus();
    });
  }

  function handleProject(name: string): void {
    closeThen(() => {
      const article = document.getElementById(projectDomId(name));
      scrollToId('projects');
      article?.focus();
    });
  }

  function handleOpen(url: string): void {
    window.open(url, '_blank', 'noopener,noreferrer');
    onOpenChange(false);
  }

  async function handleCopyEmail(): Promise<void> {
    try {
      await navigator.clipboard.writeText(siteConfig.email);
      announce('Email address copied');
    } catch {
      return;
    }
    onOpenChange(false);
  }

  return (
    <Command.Dialog
      open={open}
      onOpenChange={onOpenChange}
      label="Command menu"
      loop
      overlayClassName="layer-overlay fixed inset-0 bg-background/72 backdrop-blur-sm"
      contentClassName="layer-overlay fixed inset-x-4 top-(--dialog-offset-top) mx-auto w-auto max-w-(--dialog-width) rounded-xl border border-border bg-background shadow-overlay"
    >
      <div className="relative">
        <Search aria-hidden className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-subtle-foreground" />
        <Command.Input
          placeholder="Type a command or search…"
          className="h-12 w-full border-b border-line bg-background pr-4 pl-12 text-body text-foreground"
        />
      </div>
      <Command.List className="max-h-[min(24rem,60vh)] overflow-y-auto p-2">
        <Command.Empty className="p-4 text-center text-meta text-subtle-foreground">No results found.</Command.Empty>
        <Command.Group heading="Navigate">
          {SECTIONS.map((section) => (
            <MenuItem
              key={section.id}
              value={`navigate-${section.id}`}
              icon={<Hash className="size-4" />}
              label={section.label}
              onSelect={() => handleNavigate(section.id)}
            />
          ))}
        </Command.Group>
        <Command.Group heading="Projects">
          {projects.map((project) => (
            <MenuItem
              key={project.name}
              value={`project-${project.name}`}
              icon={<FolderGit2 className="size-4" />}
              label={project.name}
              onSelect={() => handleProject(project.name)}
            />
          ))}
        </Command.Group>
        <Command.Group heading="Links">
          <MenuItem
            value="link-github"
            icon={<GitHubIcon colored />}
            label="GitHub"
            onSelect={() => handleOpen(siteConfig.links.github)}
          />
          <MenuItem
            value="link-linkedin"
            icon={<LinkedInIcon colored />}
            label="LinkedIn"
            onSelect={() => handleOpen(siteConfig.links.linkedin)}
          />
          <MenuItem
            value="link-x"
            icon={<XIcon colored className="size-4" />}
            label="X (Twitter)"
            onSelect={() => handleOpen(siteConfig.links.x)}
          />
          <MenuItem
            value="link-medium"
            icon={<MediumIcon colored className="size-4" />}
            label="Medium"
            onSelect={() => handleOpen(siteConfig.links.medium)}
          />
          <MenuItem
            value="link-wellfound"
            icon={<WellfoundIcon colored className="size-4" />}
            label="Wellfound"
            onSelect={() => handleOpen(siteConfig.links.wellfound)}
          />
          <MenuItem
            value="link-resume"
            icon={<FileText className="size-4" />}
            label="Resume (CV)"
            onSelect={() => handleOpen(siteConfig.links.cv)}
          />
          {projects.flatMap((project) => {
            const live = 'live' in project.links ? project.links.live : undefined;
            if (!live) return [];
            return (
              <MenuItem
                key={project.name}
                value={`live-${project.name}`}
                icon={<ExternalLinkIcon className="size-4" />}
                label={`Live site: ${project.name}`}
                onSelect={() => handleOpen(live)}
              />
            );
          })}
        </Command.Group>
        <Command.Group heading="Actions">
          <MenuItem
            value="action-copy-email"
            icon={<Copy className="size-4" />}
            label="Copy email"
            onSelect={() => {
              void handleCopyEmail();
            }}
          />
          <MenuItem
            value="action-send-email"
            icon={<Mail className="size-4" />}
            label="Send email"
            onSelect={() => {
              window.location.href = `mailto:${siteConfig.email}`;
              onOpenChange(false);
            }}
          />
          <MenuItem
            value="action-theme"
            icon={isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
            label="Toggle theme"
            onSelect={() => {
              toggleTheme();
              onOpenChange(false);
            }}
          />
        </Command.Group>
      </Command.List>
      <div className="flex h-10 items-center justify-between border-t border-line px-4 font-mono text-caption text-subtle-foreground">
        <span className="inline-flex items-center gap-2">
          <Kbd>↑</Kbd>
          <Kbd>↓</Kbd>
          <span>to navigate</span>
        </span>
        <span className="inline-flex items-center gap-2">
          <Kbd>↵</Kbd>
          <span>to select</span>
        </span>
        <span className="inline-flex items-center gap-2">
          <Kbd>esc</Kbd>
          <span>to close</span>
        </span>
      </div>
    </Command.Dialog>
  );
}

