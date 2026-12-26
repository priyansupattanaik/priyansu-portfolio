type CertTone = "ice" | "mint" | "card";

export interface Certification {
  issuer: string;
  title: string;
  date: string;
  tone: CertTone;
  /** Direct verify / credential URL. */
  verifyUrl?: string;
}

export const certifications: Certification[] = [
  {
    issuer: "Great Learning",
    title: "Data Science",
    date: "Apr 2024",
    tone: "mint",
    verifyUrl: "https://verify.mygreatlearning.com/ZSBQSHNX",
  },
  {
    issuer: "Google Cloud",
    title: "Introduction to Generative AI",
    date: "Apr 2024",
    tone: "card",
    verifyUrl: "https://coursera.org/verify/F7L29BV6YLSS",
  },
  {
    issuer: "Udemy",
    title: "Full Stack Web Development",
    date: "Sep 2025",
    tone: "ice",
    verifyUrl: "https://ude.my/UC-505e4d47-72a9-4ad7-8a6f-c757efeba1c7",
  },
];
