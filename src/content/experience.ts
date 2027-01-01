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
    "Shipped full-stack product features across React UI, application logic, and database queries.",
  ],
};
