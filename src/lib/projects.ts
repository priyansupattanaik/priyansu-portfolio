import { FEATURED_PROJECTS, MORE_PROJECTS } from '../data/content';

export type CardProject = {
  id: string;
  name: string;
  image: string | null;
  imageAlt: string;
  imageWidth?: number;
  imageHeight?: number;
  summary: string;
  bullets: string[];
  tech: string[];
  live?: string;
  code?: string;
  architecture?: string;
};

const splitStack = (stack: string): string[] =>
  stack
    .split(' · ')
    .map((s) => s.trim())
    .filter(Boolean);

export const FEATURED_CARDS: CardProject[] = FEATURED_PROJECTS.map((p) => ({
  id: p.id,
  name: p.name,
  image: p.image ?? null,
  imageAlt: p.imageAlt ?? p.name,
  imageWidth: p.imageWidth ?? undefined,
  imageHeight: p.imageHeight ?? undefined,
  summary: p.summary,
  bullets: [...p.bullets],
  tech: splitStack(p.stack),
  live: p.links.live ?? undefined,
  code: p.links.code ?? undefined,
  architecture: p.links.architecture ?? undefined,
}));

export const MORE_CARDS: CardProject[] = MORE_PROJECTS.map((p) => ({
  id: p.id,
  name: p.name,
  image: null,
  imageAlt: p.name,
  summary: p.description,
  bullets: [],
  tech: splitStack(p.stack),
  live: p.links?.live ?? undefined,
  code: p.links?.code ?? undefined,
}));

// manixh shows 4 featured projects on the home page.
export const HOME_PROJECT_COUNT = 4;
