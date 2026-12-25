export interface Certification {
  issuer: string;
  title: string;
  date: string;
  verifyUrl?: string;
}

export const certifications: Certification[] = [
  {
    issuer: "AWS Academy",
    title: "Generative AI Foundations",
    date: "Aug 2026",
  },
  {
    issuer: "Google Cloud",
    title: "Introduction to Generative AI",
    date: "Apr 2024",
    verifyUrl: "https://coursera.org/verify/F7L29BV6YLSS",
  },
  {
    issuer: "Udemy",
    title: "Full Stack Web Development",
    date: "Sep 2025",
    verifyUrl: "https://ude.my/UC-505e4d47-72a9-4ad7-8a6f-c757efeba1c7",
  },
  {
    issuer: "LinkedIn Learning",
    title: "Prompt Engineering",
    date: "Jun 2024",
  },
  {
    issuer: "Great Learning",
    title: "Data Science",
    date: "2024",
    verifyUrl: "https://verify.mygreatlearning.com/ZSBQSHNX",
  },
  {
    issuer: "Trident Academy",
    title: "Android Training",
    date: "2023",
    verifyUrl: "https://cert.trident.ac.in/pages/home/verify.php?cert=1761c83692c67d8d77ae1302ada4a61e",
  },
  {
    issuer: "Oasis Infobyte",
    title: "Python Internship",
    date: "2024",
    verifyUrl: "https://oasisinfobyte.com/validation/validated.html",
  },
];
