import type { EducationItem } from '@/types/content';

export const education = [
  {
    degree: 'Post Graduate Certificate Program in Artificial Intelligence (PGCP-AI)',
    institution: 'Centre for Development of Advanced Computing (CDAC)',
    period: 'Feb 2026 – Aug 2026',
    location: 'Mumbai, India',
  },
  {
    degree: 'B.Tech, Electronics & Telecommunication Engineering',
    institution: 'Trident Academy of Technology',
    period: '2021 – 2025',
    location: 'Bhubaneswar, Odisha',
  },
] as const satisfies readonly EducationItem[];
