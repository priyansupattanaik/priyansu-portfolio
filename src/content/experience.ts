import type { ExperienceItem } from '@/types/content';

export const experience = [
  {
    role: 'Full Stack Developer Intern',
    company: 'Indoplus',
    period: 'Aug 2024 – Apr 2025',
    duration: '9 months',
    location: 'Bhubaneswar, India',
    status: 'Completed',
    bullets: [
      'Built an internal HRMS for employee management, attendance tracking, salary allocation, reports, dashboards, authentication, and RBAC using React, Node.js, and SQL.',
      'Developed MyJob, a React Native recruitment app with a React/Node.js web dashboard and SQL backend for recruiters and job seekers.',
      'Added OpenAI-based chatbot and job-description parsing features to support recruitment workflows.',
      'Deployed production components on AWS.',
    ],
    tech: ['React', 'React Native', 'Node.js', 'SQL', 'OpenAI', 'AWS'],
  },
] as const satisfies readonly ExperienceItem[];
