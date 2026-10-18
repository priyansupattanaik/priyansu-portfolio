import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';

import { GitHubIcon } from '@/components/icons/brand-icons';
import { TiltCard } from '@/components/motion/tilt-card';
import { buttonVariants } from '@/components/ui/button';
import { ExternalLink } from '@/components/ui/external-link';
import { StatusBadge } from '@/components/ui/status-badge';
import { Tag } from '@/components/ui/tag';
import type { ProjectItem as ProjectItemData } from '@/types/content';
import { projectDomId, uniqueTags } from '@/lib/format';
import { cssVars } from '@/lib/utils';

const PROJECT_ICON_SIZE_PX = 24;

type ProjectItemProps = {
  project: ProjectItemData;
  revealIndex: number;
};

export function ProjectItem({ project, revealIndex }: Readonly<ProjectItemProps>) {
  const id = projectDomId(project.name);
  const tags = uniqueTags(project.subtitle.split(', '), project.tech);
  const live = project.links.live;
  const github = project.links.github;
  const logo = project.logo;

  return (
    <div data-reveal-item style={cssVars({ '--reveal-index': revealIndex })}>
      <TiltCard className="motion-row">
        <article
          id={id}
          aria-labelledby={`${id}-title`}
          tabIndex={-1}
          className="project-item p-4"
        >
      <div className="flex flex-wrap items-center gap-2">
        {logo ? (
          <span className="project-mark inline-flex size-6 shrink-0 items-center justify-center overflow-hidden rounded-xs border border-border">
            <Image
              src={logo.light}
              alt={`${project.name} logo`}
              width={PROJECT_ICON_SIZE_PX}
              height={PROJECT_ICON_SIZE_PX}
              className="size-full object-contain dark:hidden"
              unoptimized
            />
            <Image
              src={logo.dark}
              alt={`${project.name} logo`}
              width={PROJECT_ICON_SIZE_PX}
              height={PROJECT_ICON_SIZE_PX}
              className="hidden size-full object-contain dark:block"
              unoptimized
            />
          </span>
        ) : null}
        <h3 id={`${id}-title`} className="text-title text-foreground">
          {project.name}
        </h3>
        {project.status === 'Live' ? <StatusBadge>{project.status}</StatusBadge> : null}
        <div className="ml-auto flex flex-wrap gap-2">
          {live ? (
            <ExternalLink
              href={live}
              ariaLabel={`${project.name}: Live site (opens in new tab)`}
              className={buttonVariants({ variant: 'ghost', size: 'md', className: 'h-8' })}
            >
              Live site
              <ArrowUpRight aria-hidden className="link-arrow size-4" />
            </ExternalLink>
          ) : null}
          {github ? (
            <ExternalLink
              href={github}
              ariaLabel={`${project.name}: Source code on GitHub (opens in new tab)`}
              className={buttonVariants({ variant: 'ghost', size: 'md', className: 'h-8' })}
            >
              Source
              <GitHubIcon />
            </ExternalLink>
          ) : null}
        </div>
      </div>
      <ul className="mt-3 flex flex-wrap gap-2" aria-label="Technologies">
        {tags.map((tag) => (
          <Tag key={tag}>{tag}</Tag>
        ))}
      </ul>
      <ul className="mt-3 list-disc space-y-2 pl-5 marker:text-subtle-foreground">
        {project.description.map((line) => (
          <li key={line} className="text-body text-muted-foreground">
            {line}
          </li>
        ))}
      </ul>
        </article>
      </TiltCard>
    </div>
  );
}
