import type { Metadata, Viewport } from 'next';

import { designTokens } from '@/config/design-tokens';
import { siteConfig } from '@/content/site';
import { skills } from '@/content/skills';

const KEYWORD_CANDIDATES = [
  'AI Engineer',
  'LLMs',
  'Multi-Agent Systems',
  'RAG',
  'FastAPI',
  'React',
] as const;

const skillItems = skills.flatMap((group) => group.items);
const keywords = KEYWORD_CANDIDATES.filter(
  (keyword) => keyword === siteConfig.role || skillItems.some((item) => item === keyword),
);

const [firstName, ...restName] = siteConfig.name.split(' ');
const lastName = restName.join(' ');

export const siteMetadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.title,
    template: `%s · ${siteConfig.name}`,
  },
  description: siteConfig.summary[0],
  applicationName: siteConfig.name,
  authors: [{ name: siteConfig.name, url: siteConfig.url }],
  creator: siteConfig.name,
  keywords: [...keywords],
  alternates: { canonical: '/' },
  openGraph: {
    type: 'profile',
    url: '/',
    siteName: siteConfig.name,
    title: siteConfig.title,
    description: siteConfig.summary[0],
    locale: 'en_US',
    firstName,
    lastName,
  },
  twitter: {
    card: 'summary_large_image',
    title: siteConfig.title,
    description: siteConfig.summary[0],
  },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false },
} as const satisfies Metadata;

export const siteViewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: designTokens.light.background },
    { media: '(prefers-color-scheme: dark)', color: designTokens.dark.background },
  ],
  colorScheme: 'light dark',
  width: 'device-width',
  initialScale: 1,
} as const satisfies Viewport;
