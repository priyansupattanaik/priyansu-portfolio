import type { SiteConfig } from '@/types/content';

export const siteConfig = {
  name: 'Priyansu Pattanaik',
  role: 'AI Engineer',
  title: 'Priyansu Pattanaik — AI Engineer',
  url: 'https://priyansupattanaik.vercel.app',
  email: 'priyansupattanaikwork@gmail.com',
  summary: [
    'I’m Priyansu Pattanaik, an AI Engineer building LLM-powered products, RAG systems, and multi-agent AI experiences.',
  ],
  links: {
    github: 'https://github.com/priyansupattanaik',
    linkedin: 'https://linkedin.com/in/priyansupattanaik',
    cv: '/Priyansu_Pattanaik_CV.pdf',
    x: 'https://x.com/priyansupattana',
    medium: 'https://medium.com/@priyansupattanaik',
    wellfound: 'https://wellfound.com/u/priyansupattanaik',
  },
} as const satisfies SiteConfig;
