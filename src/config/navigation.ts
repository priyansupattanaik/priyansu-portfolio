export const SECTIONS = [
  { id: 'experience', label: 'Experience', inNav: true },
  { id: 'projects', label: 'Projects', inNav: true },
  { id: 'skills', label: 'Skills', inNav: true },
  { id: 'education', label: 'Education', inNav: false },
  { id: 'certifications', label: 'Certifications', inNav: false },
] as const satisfies readonly { id: string; label: string; inNav: boolean }[];

export type SectionId = (typeof SECTIONS)[number]['id'];
