import React from "react";
import {
  Blocks,
  Clapperboard,
  Cpu,
  Layers,
  Link,
  Linkedin,
  Mail,
  Palette,
} from "lucide-react";
import defaultData from "../data/data";
import type {
  Certification,
  Experience,
  Project,
  Skill,
  SkillCategory,
  SocialLink,
} from "../data/data";

export type ContentSkillCategory = {
  name: string;
  icon: string;
  skills: Skill[];
};

export type ContentSocialLink = {
  id: string;
  name: string;
  url: string;
  icon: string;
};

export type LinkedInBadgeContent = {
  vanity: string;
  size: "small" | "medium" | "large" | "extra-large";
  theme: "auto" | "light" | "dark";
  showBadge: boolean;
};

export type PortfolioContent = {
  personalInfo: typeof defaultData.personalInfo;
  sections: { id: string; title: string }[];
  certifications: Certification[];
  skills: ContentSkillCategory[];
  projects: Project[];
  experience: Experience[];
  socialLinks: ContentSocialLink[];
  linkedinBadge?: Partial<LinkedInBadgeContent>;
};

export type PortfolioData = {
  personalInfo: {
    name: string;
    title: string;
    description: string;
    resumeUrl: string;
    profileImage: string;
    email: string;
    sectionTitles: {
      projects: string;
      experience: string;
      skills: string;
      certifications: string;
      contact: string;
    };
  };
  sections: { id: string; title: string; subtitle?: string }[];
  certifications: Certification[];
  skills: SkillCategory[];
  projects: Project[];
  experience: Experience[];
  socialLinks: SocialLink[];
  linkedinBadge: LinkedInBadgeContent;
};

const categoryIconMap: Record<string, React.ReactNode> = {
  layers: <Layers className="w-6 h-6" strokeWidth={1.5} />,
  blocks: <Blocks className="w-6 h-6" strokeWidth={1.5} />,
  clapperboard: <Clapperboard className="w-6 h-6" strokeWidth={1.5} />,
  palette: <Palette className="w-6 h-6" strokeWidth={1.5} />,
  cpu: <Cpu className="w-6 h-6" strokeWidth={1.5} />,
};

const socialIconMap: Record<string, React.ReactNode> = {
  linkedin: <Linkedin className="w-5 h-5" strokeWidth={1.5} />,
  mail: <Mail className="w-5 h-5" strokeWidth={1.5} />,
  email: <Mail className="w-5 h-5" strokeWidth={1.5} />,
  link: <Link className="w-5 h-5" strokeWidth={1.5} />,
  medium: <Link className="w-5 h-5" strokeWidth={1.5} />,
};

const isRecord = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === "object" && !Array.isArray(v);

const asString = (v: unknown, fallback = "") =>
  typeof v === "string" ? v : fallback;

const asStringArray = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];

export const mergePortfolioContent = (
  base: PortfolioData,
  override: Partial<PortfolioContent> | null | undefined,
): PortfolioData => {
  if (!override || !isRecord(override)) return base;

  const mapSkills = (cats: unknown): SkillCategory[] => {
    if (!Array.isArray(cats) || cats.length === 0) return base.skills;
    return cats
      .filter(isRecord)
      .map((c) => ({
        name: asString(c.name, "Skills"),
        icon: categoryIconMap[asString(c.icon).toLowerCase()] ??
          base.skills[0]?.icon ??
          (<Layers className="w-6 h-6" strokeWidth={1.5} />),
        skills: Array.isArray(c.skills)
          ? (c.skills as unknown[])
              .filter(isRecord)
              .map((s) => ({
                name: asString(s.name, "Skill"),
                image: asString(s.image),
              }))
              .filter((s) => s.name && s.image)
          : [],
      }))
      .filter((c) => c.skills.length > 0);
  };

  const mapSocial = (links: unknown): SocialLink[] => {
    if (!Array.isArray(links) || links.length === 0) return base.socialLinks;
    return links
      .filter(isRecord)
      .map((l) => {
        const id = asString(l.id, asString(l.name).toLowerCase());
        const iconKey = asString(l.icon, id).toLowerCase();
        return {
          id,
          name: asString(l.name, "Link"),
          url: asString(l.url),
          icon:
            socialIconMap[iconKey] ??
            base.socialLinks.find((b) => b.id === id)?.icon ??
            (<Link className="w-5 h-5" strokeWidth={1.5} />),
        };
      })
      .filter((l) => l.name && l.url);
  };

  const o = override as Record<string, unknown>;
  const personal = isRecord(o.personalInfo) ? (o.personalInfo as Record<string, unknown>) : null;

  const mapBadge = (v: unknown): LinkedInBadgeContent => {
    const fallback: LinkedInBadgeContent = {
      vanity: "priyansupattanaik",
      size: "medium",
      theme: "auto",
      showBadge: true,
    };
    const baseBadge = (base as { linkedinBadge?: Partial<LinkedInBadgeContent> }).linkedinBadge;
    const merged = { ...fallback, ...(baseBadge ?? {}) };
    if (!isRecord(v)) return merged;
    const vanity = asString(v.vanity, merged.vanity);
    const size = asString(v.size, merged.size);
    const theme = asString(v.theme, merged.theme);
    return {
      vanity: /^[A-Za-z0-9-]{3,100}$/.test(vanity) ? vanity : merged.vanity,
      size: (["small", "medium", "large", "extra-large"] as const).includes(
        size as LinkedInBadgeContent["size"],
      )
        ? (size as LinkedInBadgeContent["size"])
        : merged.size,
      theme: (["auto", "light", "dark"] as const).includes(
        theme as LinkedInBadgeContent["theme"],
      )
        ? (theme as LinkedInBadgeContent["theme"])
        : merged.theme,
      showBadge: typeof v.showBadge === "boolean" ? v.showBadge : merged.showBadge,
    };
  };

  return {
    ...base,
    personalInfo: {
      ...base.personalInfo,
      ...(personal
        ? {
            name: asString(personal.name, base.personalInfo.name),
            title: asString(personal.title, base.personalInfo.title),
            description: asString(personal.description, base.personalInfo.description),
            resumeUrl: asString(personal.resumeUrl, base.personalInfo.resumeUrl),
            profileImage: asString(personal.profileImage, base.personalInfo.profileImage),
            email: asString(personal.email, base.personalInfo.email),
            sectionTitles: {
              ...base.personalInfo.sectionTitles,
              ...((isRecord(personal.sectionTitles)
                ? personal.sectionTitles
                : {}) as Partial<typeof base.personalInfo.sectionTitles>),
            },
          }
        : {}),
    },
    sections:
      Array.isArray(o.sections) && o.sections.length > 0
        ? (o.sections as unknown[]).filter(isRecord).map((s) => ({
            id: asString(s.id),
            title: asString(s.title),
          })).filter((s) => s.id && s.title)
        : base.sections,
    certifications: Array.isArray(o.certifications) && o.certifications.length > 0
      ? (o.certifications as Certification[])
      : base.certifications,
    skills: mapSkills(o.skills),
    projects: Array.isArray(o.projects) && o.projects.length > 0
      ? (o.projects as Project[])
      : base.projects,
    experience: Array.isArray(o.experience) && o.experience.length > 0
      ? (o.experience as Experience[])
      : base.experience,
    socialLinks: mapSocial(o.socialLinks),
    linkedinBadge: mapBadge(o.linkedinBadge),
  };
};

export const fetchPortfolioContent = async (): Promise<Partial<PortfolioContent> | null> => {
  try {
    const res = await fetch("/content/portfolio.json", { headers: { Accept: "application/json" } });
    if (!res.ok) return null;
    const json = (await res.json()) as unknown;
    if (!isRecord(json)) return null;
    // Basic sanity: must have personalInfo or projects to be considered valid.
    if (!isRecord(json.personalInfo) && !Array.isArray(json.projects)) return null;
    void asStringArray;
    return json as Partial<PortfolioContent>;
  } catch {
    return null;
  }
};
