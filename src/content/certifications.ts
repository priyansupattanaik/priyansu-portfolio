import type { CertificationItem } from '@/types/content';

export const certifications = [
  {
    name: 'Generative AI Foundations',
    issuer: 'AWS Academy',
    date: '2026-08-01',
  },
  {
    name: 'Introduction to Generative AI',
    issuer: 'Google Cloud (via Coursera)',
    date: '2024-04-20',
    url: 'https://coursera.org/verify/F7L29BV6YLSS',
  },
  {
    name: 'Introduction to Prompt Engineering for Generative AI',
    issuer: 'LinkedIn Learning',
    date: '2024-06-18',
    url: 'https://www.linkedin.com/learning/certificates/b200d9c03224cc567fd9a78a6ba0e8b93b86797eb748f9b6da96cf7057d3c296?trk=share_certificate',
  },
  {
    name: 'Introduction to Artificial Intelligence (NASBA CPE)',
    issuer: 'LinkedIn Learning (NASBA CPE)',
    date: '2024-05-27',
    url: 'https://www.linkedin.com/learning/certificates/bf3439734d5edbeb764f2d704efc915d0d95f762f2aa70108779235e45fe3c44?trk=share_certificate',
  },
  {
    name: 'Generative AI Skills for Creative Content: Opportunities, Issues, and Ethics',
    issuer: 'LinkedIn Learning',
    date: '2024-06-18',
    url: 'https://www.linkedin.com/learning/certificates/ed9e88946a2a8dea08b42eab7c38b713737ffcd2bb096d94a9635815f07045b5?trk=share_certificate',
  },
  {
    name: 'AI Productivity Hacks to Reimagine Your Workday and Career (PMI)',
    issuer: 'LinkedIn Learning (PMI PDU)',
    date: '2024-06-18',
    url: 'https://www.linkedin.com/learning/certificates/c6e34a8a8b78f06e9910cc1fad85614ea2c10ee83a0610a471920527e1d98dab?trk=share_certificate',
  },
  {
    name: 'AI Productivity Hacks to Reimagine Your Workday and Career (SHRM)',
    issuer: 'LinkedIn Learning (SHRM PDC)',
    date: '2024-06-18',
    url: 'https://www.linkedin.com/learning/certificates/ca38b9a827dd59582d01518a7e6713cbebba6706109b130048aafee5a5e38d72?trk=share_certificate',
  },
  {
    name: 'AI Productivity Hacks to Reimagine Your Workday and Career (HRCI)',
    issuer: 'LinkedIn Learning (HRCI Recertification)',
    date: '2024-06-18',
    url: 'https://www.linkedin.com/learning/certificates/5d57ff428a04f32953ee7adf626d493714313a5fe7b12d5ff7729f98759a3a3d?trk=share_certificate',
  },
  {
    name: 'The Complete Full-Stack Web Development Bootcamp',
    issuer: 'Udemy',
    date: '2025-09-26',
    url: 'https://ude.my/UC-505e4d47-72a9-4ad7-8a6f-c757efeba1c7',
  },
  {
    name: 'Full Stack Developer Internship',
    issuer: 'Indoplus Pvt. Ltd.',
    date: '2025-04-02',
    url: 'https://indoplus.co.in/verify/67fe41b4e108698864732d67',
  },
  {
    name: 'Data Science Foundations',
    issuer: 'Great Learning Academy',
    date: '2024-06-30',
    url: 'https://verify.mygreatlearning.com/ZSBQSHNX',
  },
  {
    name: 'AICTE OIB-SIP Internship in Python Programming',
    issuer: 'Oasis Infobyte',
    date: '2024-06-05',
    url: 'https://oasisinfobyte.com/validation/validated.html',
  },
  {
    name: 'Internship Offer Letter - Python Programming',
    issuer: 'Oasis Infobyte',
    date: '2024-05-01',
    url: 'https://oasisinfobyte.com/validation/validated.html',
  },
  {
    name: 'Data Analytics and Visualization Job Simulation',
    issuer: 'Accenture (via Forage)',
    date: '2023-10-29',
    url: 'https://www.theforage.com/simulations/accenture-north-america/data-analytics-emp',
  },
  {
    name: 'On-Premise Sales Job Simulation',
    issuer: 'Red Bull (via Forage)',
    date: '2023-10-29',
    url: 'https://www.theforage.com/simulations/red-bull/on-premise-sales-pvh7',
  },
  {
    name: 'Web Development Training',
    issuer: 'Acmegrade',
    date: '2024-04-12',
  },
  {
    name: 'Android Industry Oriented Training',
    issuer: 'Trident Academy of Technology',
    date: '2023-09-30',
  },
  {
    name: 'Seminar on Emerging Technologies',
    issuer: 'Trident Academy of Technology',
    date: '2023-01-12',
  },
  {
    name: 'Certificate of Appreciation - Trithon Triplets',
    issuer: 'Trident Academy of Technology',
    date: '2023-12-31',
  },
  {
    name: 'PreCAT - Preparatory Course For CDAC Entrance',
    issuer: 'SunBeam Infotech Pvt. Ltd.',
    date: '2026-01-08',
  },
] as const satisfies readonly CertificationItem[];
