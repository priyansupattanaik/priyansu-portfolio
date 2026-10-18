import Image from 'next/image';
import { ArrowUpRight, BookOpen, CalendarDays, FileText, GitFork, Link2 } from 'lucide-react';
import type { ReactNode } from 'react';

import {
  GitHubIcon,
  LinkedInIcon,
  MediumIcon,
  WellfoundIcon,
  XIcon,
} from '@/components/icons/brand-icons';
import { Panel, PanelContent, PanelHeader, PanelTitle } from '@/components/layout/panel';
import { CountUp } from '@/components/motion/count-up';
import { IconTile } from '@/components/ui/icon-tile';
import { siteConfig } from '@/content/site';
import { socialProfiles } from '@/content/social-profiles';
import { toDisplayUrl } from '@/lib/format';
import { cn, cssVars, MAX_REVEAL_INDEX } from '@/lib/utils';

type ConnectItem = {
  key: string;
  label: string;
  href: string;
  external: boolean;
  iconTile: ReactNode;
  placementClass?: string;
  preview?: ReactNode;
};

type Stat = { readonly value: number; readonly label: string };

function cellBorderClass(index: number): string {
  const isLastMobile = index === 5;
  const isSmBottomRow = index >= 4;
  const isSmRightCol = index % 2 === 1;
  const isMdBottomRow = index >= 3;
  const isMdRightCol = index % 3 === 2;

  return cn(
    'border-line',
    !isLastMobile && 'border-b',
    isSmBottomRow ? 'sm:border-b-0' : 'sm:border-b',
    isSmRightCol ? 'sm:border-r-0' : 'sm:border-r',
    isMdBottomRow ? 'md:border-b-0' : 'md:border-b',
    isMdRightCol ? 'md:border-r-0' : 'md:border-r',
  );
}

function CardShell({ children, wide = false }: Readonly<{ children: ReactNode; wide?: boolean }>) {
  return (
    <div
      className={cn(
        'social-card overflow-hidden rounded-xl border border-border bg-surface text-foreground shadow-overlay',
        wide ? 'w-[min(calc(100vw-2rem),21rem)]' : 'w-[min(calc(100vw-2rem),20rem)]',
      )}
    >
      {children}
    </div>
  );
}

function CardBanner({ src, alt, icon }: Readonly<{ src: string; alt: string; icon: ReactNode }>) {
  return (
    <div className="social-card-banner relative h-20 w-full overflow-hidden bg-surface-2">
      <Image src={src} alt={alt} fill sizes="320px" className="object-cover" />
      <span className="absolute top-2 right-2 inline-flex size-6 items-center justify-center rounded-md border border-border bg-surface/90 text-foreground">
        {icon}
      </span>
    </div>
  );
}

function CardHeaderBar({ icon, title, aside }: Readonly<{ icon: ReactNode; title: string; aside?: ReactNode }>) {
  return (
    <div className="flex items-center justify-between gap-2 border-b border-line bg-surface-2/60 px-3 py-2">
      <div className="flex min-w-0 items-center gap-2">
        {icon}
        <strong className="truncate font-mono text-caption font-medium text-foreground">{title}</strong>
      </div>
      {aside}
    </div>
  );
}

function CardAvatar({ src, alt }: Readonly<{ src: string; alt: string }>) {
  return (
    <div className="social-card-avatar relative size-12 shrink-0 overflow-hidden rounded-full border-2 border-surface bg-surface">
      <Image src={src} alt={alt} fill sizes="48px" className="object-cover" />
    </div>
  );
}

function CardName({ name, handle }: Readonly<{ name: string; handle: string }>) {
  return (
    <div className="min-w-0">
      <span className="block truncate text-title font-medium leading-tight text-foreground">{name}</span>
      <span className="block truncate font-mono text-caption text-subtle-foreground">{handle}</span>
    </div>
  );
}

function CardIdentity({ src, alt, name, handle }: Readonly<{ src: string; alt: string; name: string; handle: string }>) {
  return (
    <div className="flex items-center gap-3">
      <CardAvatar src={src} alt={alt} />
      <CardName name={name} handle={handle} />
    </div>
  );
}

function CardStats({ stats }: Readonly<{ stats: readonly Stat[] }>) {
  return (
    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-line pt-2 font-mono text-caption text-subtle-foreground">
      {stats.map((stat) => (
        <span key={stat.label}>
          <strong className="font-medium text-foreground">
            <CountUp value={stat.value} />
          </strong>{' '}
          {stat.label}
        </span>
      ))}
    </div>
  );
}

function PreviewFooter({ label }: Readonly<{ label: string }>) {
  return (
    <div className="mt-3 flex items-center justify-between border-t border-line pt-2 font-mono text-caption text-muted-foreground">
      <span>{label}</span>
      <ArrowUpRight aria-hidden className="size-3.5 shrink-0" />
    </div>
  );
}

function LinkedInPreview() {
  const profile = socialProfiles.linkedin;

  return (
    <CardShell>
      <CardBanner
        src={profile.banner}
        alt="LinkedIn profile banner"
        icon={<LinkedInIcon colored className="size-3" />}
      />
      <div className="social-card-body p-3">
        <div className="relative -mt-9 mb-2">
          <CardAvatar src={profile.avatar} alt={`${profile.name} on LinkedIn`} />
        </div>
        <span className="block text-title font-medium leading-tight text-foreground">{profile.name}</span>
        <p className="mt-1 line-clamp-3 text-caption leading-snug text-muted-foreground">{profile.headline}</p>
        <CardStats stats={profile.stats} />
        <PreviewFooter label="Open LinkedIn profile" />
      </div>
    </CardShell>
  );
}

function XPreview() {
  const profile = socialProfiles.x;

  return (
    <CardShell>
      <CardBanner src={profile.banner} alt="X profile banner" icon={<XIcon colored className="size-3" />} />
      <div className="social-card-body p-3">
        <div className="relative -mt-9 mb-2">
          <CardAvatar src={profile.avatar} alt={`${profile.name} on X`} />
        </div>
        <CardName name={profile.name} handle={`@${profile.handle}`} />
        <p className="mt-2 line-clamp-2 text-caption leading-snug text-foreground">{profile.bio}</p>
        <span className="mt-2 flex items-center gap-1 font-mono text-caption text-subtle-foreground">
          <CalendarDays aria-hidden className="size-3 shrink-0" />
          {profile.joined}
        </span>
        <CardStats stats={profile.stats} />
        <PreviewFooter label="Open X profile" />
      </div>
    </CardShell>
  );
}

function GitHubPreview() {
  const profile = socialProfiles.github;

  return (
    <CardShell wide>
      <CardHeaderBar icon={<GitHubIcon colored className="size-4 shrink-0" />} title={profile.handle} />
      <div className="social-card-body p-3">
        <CardIdentity src={profile.avatar} alt={`${profile.handle} on GitHub`} name={profile.name} handle={profile.handle} />
        <p className="mt-2 text-caption leading-snug text-foreground">{profile.bio}</p>
        <span className="mt-1 flex items-center gap-1 font-mono text-caption text-subtle-foreground">
          <Link2 aria-hidden className="size-3 shrink-0" />
          {profile.website}
        </span>
        <CardStats stats={profile.stats} />
        <div className="mt-2 space-y-2 border-t border-line pt-2">
          <span className="block font-mono text-caption uppercase tracking-wider text-subtle-foreground">Pinned</span>
          {profile.pinned.map((repo) => (
            <div key={repo.name} className="rounded-md border border-line bg-surface-2 p-2">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate font-mono text-caption font-medium text-foreground">{repo.name}</span>
                <span className="rounded-full border border-border px-2 font-mono text-caption text-subtle-foreground">Public</span>
              </div>
              <div className="mt-1 flex items-center gap-3 font-mono text-caption text-subtle-foreground">
                <span>{repo.language}</span>
                <span className="inline-flex items-center gap-1">
                  <GitFork aria-hidden className="size-3 shrink-0" />
                  <CountUp value={repo.forks} />
                </span>
              </div>
            </div>
          ))}
        </div>
        <PreviewFooter label="Open GitHub profile" />
      </div>
    </CardShell>
  );
}

function MediumPreview() {
  const profile = socialProfiles.medium;

  return (
    <CardShell>
      <CardHeaderBar
        icon={<MediumIcon colored className="size-4 shrink-0" />}
        title={`@${profile.handle}`}
        aside={<span className="font-mono text-caption text-subtle-foreground">Medium</span>}
      />
      <div className="social-card-body p-3">
        <CardIdentity
          src={profile.avatar}
          alt={`${profile.name} on Medium`}
          name={profile.name}
          handle={`@${profile.handle}`}
        />
        <p className="mt-2 line-clamp-3 text-caption leading-snug text-muted-foreground">{profile.bio}</p>
        <CardStats stats={profile.stats} />
        <div className="mt-2 space-y-2 border-t border-line pt-2">
          <span className="block font-mono text-caption uppercase tracking-wider text-subtle-foreground">
            Latest story
          </span>
          <div className="rounded-md border border-line bg-surface-2 p-2">
            <div className="flex items-center gap-1 font-mono text-caption text-subtle-foreground">
              <BookOpen aria-hidden className="size-3 shrink-0" />
              <span>{profile.latestStory.date}</span>
            </div>
            <span className="mt-1 block line-clamp-2 text-caption font-medium leading-snug text-foreground">
              {profile.latestStory.title}
            </span>
          </div>
        </div>
        <PreviewFooter label="Open Medium profile" />
      </div>
    </CardShell>
  );
}

function WellfoundPreview() {
  const profile = socialProfiles.wellfound;

  return (
    <CardShell>
      <CardHeaderBar icon={<WellfoundIcon colored className="size-4 shrink-0" />} title={profile.handle} />
      <div className="social-card-body p-3">
        <CardIdentity
          src={profile.avatar}
          alt={`${profile.name} on Wellfound`}
          name={profile.name}
          handle={profile.handle}
        />
        <p className="mt-2 text-caption leading-snug text-foreground">{profile.headline}</p>
        <PreviewFooter label="Open Wellfound profile" />
      </div>
    </CardShell>
  );
}

export function ProfileLinks() {
  const items: readonly ConnectItem[] = [
    {
      key: 'resume',
      label: 'Resume',
      href: siteConfig.links.cv,
      external: true,
      iconTile: (
        <IconTile className="rounded-md">
          <FileText aria-hidden className="size-4" />
        </IconTile>
      ),
    },
    {
      key: 'medium',
      label: 'Medium',
      href: siteConfig.links.medium,
      external: true,
      iconTile: (
        <IconTile className="rounded-md">
          <MediumIcon colored className="size-4" />
        </IconTile>
      ),
      placementClass:
        'left-1/2 -translate-x-1/2 sm:left-auto sm:right-0 sm:translate-x-0 md:left-1/2 md:-translate-x-1/2 md:right-auto',
      preview: <MediumPreview />,
    },
    {
      key: 'github',
      label: 'GitHub',
      href: siteConfig.links.github,
      external: true,
      iconTile: (
        <IconTile className="rounded-md">
          <GitHubIcon colored className="size-4" />
        </IconTile>
      ),
      placementClass:
        'left-1/2 -translate-x-1/2 sm:left-0 sm:right-auto sm:translate-x-0 md:left-auto md:right-0 md:translate-x-0',
      preview: <GitHubPreview />,
    },
    {
      key: 'linkedin',
      label: 'LinkedIn',
      href: siteConfig.links.linkedin,
      external: true,
      iconTile: (
        <IconTile className="rounded-md">
          <LinkedInIcon colored className="size-4" />
        </IconTile>
      ),
      placementClass:
        'left-1/2 -translate-x-1/2 sm:left-auto sm:right-0 sm:translate-x-0 md:left-0 md:right-auto md:translate-x-0',
      preview: <LinkedInPreview />,
    },
    {
      key: 'x',
      label: 'X (Twitter)',
      href: siteConfig.links.x,
      external: true,
      iconTile: (
        <IconTile className="rounded-md">
          <XIcon colored className="size-4" />
        </IconTile>
      ),
      placementClass:
        'left-1/2 -translate-x-1/2 sm:left-0 sm:right-auto sm:translate-x-0 md:left-1/2 md:-translate-x-1/2 md:right-auto',
      preview: <XPreview />,
    },
    {
      key: 'wellfound',
      label: 'Wellfound',
      href: siteConfig.links.wellfound,
      external: true,
      iconTile: (
        <IconTile className="rounded-md">
          <WellfoundIcon colored className="size-4" />
        </IconTile>
      ),
      placementClass:
        'left-1/2 -translate-x-1/2 sm:left-auto sm:right-0 sm:translate-x-0 md:left-auto md:right-0 md:translate-x-0',
      preview: <WellfoundPreview />,
    },
  ];

  return (
    <Panel id="connect" ariaLabel="Connect">
      <PanelHeader>
        <PanelTitle id="connect-title">Connect</PanelTitle>
      </PanelHeader>
      <PanelContent>
        <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3">
          {items.map((item, index) => (
            <li
              key={item.key}
              data-reveal-item
              style={cssVars({ '--reveal-index': Math.min(index, MAX_REVEAL_INDEX) })}
              className={cn(
                'motion-row relative connect-item group/preview hover:z-50 focus-within:z-50',
                cellBorderClass(index),
              )}
            >
              <a
                href={item.href}
                target={item.external ? '_blank' : undefined}
                rel={item.external ? 'noopener noreferrer' : undefined}
                aria-label={`${item.label} (${toDisplayUrl(item.href)}) (opens in new tab)`}
                className="group flex items-center justify-between gap-3 p-4 transition-[background-color] duration-(--duration-fast) ease-(--ease-out) hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-(--accent) focus-visible:-outline-offset-2"
              >
                <div className="flex min-w-0 items-center gap-3">
                  {item.iconTile}
                  <span className="min-w-0 truncate text-title font-medium text-foreground">
                    {item.label}
                  </span>
                </div>
                <ArrowUpRight
                  aria-hidden
                  className="link-arrow size-4 shrink-0 text-muted-foreground group-hover:text-foreground"
                />
                <span className="sr-only"> (opens in new tab)</span>
              </a>

              {item.preview ? (
                <div
                  role="tooltip"
                  className={cn(
                    'absolute bottom-full mb-2 z-50 pointer-events-none group-hover/preview:pointer-events-auto',
                    'before:absolute before:top-full before:inset-x-0 before:h-2 before:content-[\'\']',
                    item.placementClass,
                    'opacity-0 invisible scale-95 translate-y-1',
                    'group-hover/preview:opacity-100 group-hover/preview:visible group-hover/preview:scale-100 group-hover/preview:translate-y-0',
                    'group-focus-within/preview:opacity-100 group-focus-within/preview:visible group-focus-within/preview:scale-100 group-focus-within/preview:translate-y-0',
                    'connect-preview',
                  )}
                >
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={-1}
                    aria-hidden="true"
                    className="block focus:outline-none"
                  >
                    {item.preview}
                  </a>
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      </PanelContent>
    </Panel>
  );
}
