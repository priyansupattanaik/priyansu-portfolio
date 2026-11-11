type CertTone = "lilac" | "ice" | "mint" | "card";

export interface Certification {
  issuer: string;
  title: string;
  date: string;
  tone: CertTone;
  /** Direct verify / credential URL. Omitted when the certificate has none. */
  verifyUrl?: string;
}

export const certifications: Certification[] = [
  // ── Original certifications ────────────────────────────────────────────
  {
    issuer: "Google Cloud",
    title: "Introduction to Generative AI",
    date: "Apr 2024",
    tone: "card",
    verifyUrl: "https://coursera.org/verify/F7L29BV6YLSS",
  },
  {
    issuer: "LinkedIn Learning",
    title: "Prompt Engineering",
    date: "Jun 2024",
    tone: "mint",
  },
  {
    issuer: "Udemy",
    title: "Full Stack Web Development",
    date: "Sep 2025",
    tone: "ice",
  },
  // ── Certifications added Nov 2026 ───────────────────────────────────────
  {
    issuer: "HRCI",
    title: "AI Productivity",
    date: "2024",
    tone: "lilac",
  },
  {
    issuer: "PMI",
    title: "AI Productivity",
    date: "2024",
    tone: "mint",
  },
  {
    issuer: "SHRM",
    title: "AI Productivity",
    date: "2024",
    tone: "ice",
  },
  {
    issuer: "Trident Academy",
    title: "Android Training",
    date: "2023",
    tone: "card",
  },
  {
    issuer: "Accenture / Forage",
    title: "Data Analytics",
    date: "2023",
    tone: "lilac",
  },
  {
    issuer: "Great Learning",
    title: "Data Science",
    date: "2024",
    tone: "mint",
  },
  {
    issuer: "Indoplus",
    title: "Full Stack Internship",
    date: "2025",
    tone: "ice",
  },
  {
    issuer: "LinkedIn Learning",
    title: "Generative AI Ethics",
    date: "2024",
    tone: "card",
  },
  {
    issuer: "NASBA",
    title: "Introduction to AI",
    date: "2024",
    tone: "lilac",
  },
  {
    issuer: "Oasis Infobyte",
    title: "Python Internship",
    date: "2024",
    tone: "mint",
    verifyUrl: "https://oasisinfobyte.com/validation/validated.html",
  },
];
