export type SiteConfig = {
  readonly name: string;
  readonly role: string;
  readonly title: string;
  readonly url: string;
  readonly email: string;
  readonly phone?: string;
  readonly summary: readonly [string, ...string[]];
  readonly links: {
    readonly github: string;
    readonly linkedin: string;
    readonly cv: string;
    readonly x: string;
    readonly medium: string;
    readonly wellfound: string;
  };
};

export type ExperienceItem = {
  readonly role: string;
  readonly company: string;
  readonly period: string;
  readonly duration: string;
  readonly location: string;
  readonly status?: string;
  readonly bullets: readonly string[];
  readonly tech: readonly string[];
};

type ProjectStatus = 'Live';

type ProjectLinks = {
  readonly live?: string;
  readonly github?: string;
};

type ProjectLogo = {
  readonly light: string;
  readonly dark: string;
};

export type ProjectItem = {
  readonly name: string;
  readonly status?: ProjectStatus;
  readonly subtitle: string;
  readonly description: readonly string[];
  readonly tech: readonly string[];
  readonly links: ProjectLinks;
  readonly logo?: ProjectLogo;
};

export type SkillGroup = {
  readonly label: string;
  readonly items: readonly string[];
};

export type EducationItem = {
  readonly degree: string;
  readonly institution: string;
  readonly period: string;
  readonly location: string;
};

export type CertificationItem = {
  readonly name: string;
  readonly issuer: string;
  readonly date: string;
  readonly url?: string;
};

type SocialStat = {
  readonly value: number;
  readonly label: string;
};

type SocialIdentity = {
  readonly name: string;
  readonly handle: string;
  readonly avatar: string;
};

export type SocialProfiles = {
  readonly github: SocialIdentity & {
    readonly bio: string;
    readonly website: string;
    readonly stats: readonly SocialStat[];
    readonly pinned: readonly { readonly name: string; readonly language: string; readonly forks: number }[];
  };
  readonly x: SocialIdentity & {
    readonly banner: string;
    readonly bio: string;
    readonly joined: string;
    readonly stats: readonly SocialStat[];
  };
  readonly linkedin: SocialIdentity & {
    readonly banner: string;
    readonly headline: string;
    readonly stats: readonly SocialStat[];
  };
  readonly medium: SocialIdentity & {
    readonly bio: string;
    readonly stats: readonly SocialStat[];
    readonly latestStory: { readonly title: string; readonly date: string };
  };
  readonly wellfound: SocialIdentity & {
    readonly headline: string;
  };
};
