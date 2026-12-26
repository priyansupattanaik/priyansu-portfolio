export type ExperienceItem = {
  org: string;
  role: string;
  dates: string;
  logo: string;
  logoWidth: number;
  logoHeight: number;
  highlights?: readonly string[];
};

export const experience: ExperienceItem = {
  org: "Indoplus",
  role: "Full Stack Developer Intern",
  dates: "Aug 2024 to Apr 2025",
  logo: "/experience/indoplus-mark.png",
  logoWidth: 176,
  logoHeight: 175,
  highlights: [
    "Full-stack development across the interface, application logic, and data access.",
    "Internship scope at Indoplus, August 2024 to April 2025.",
  ],
};
