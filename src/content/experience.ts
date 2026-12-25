export type ExperienceItem = {
  org: string;
  role: string;
  dates: string;
  logo: string;
  logoWidth: number;
  logoHeight: number;
  highlights: readonly string[];
};

export const experience: ExperienceItem = {
  org: "Indoplus",
  role: "Full Stack Developer Intern",
  dates: "AUG 2024 — APR 2025",
  logo: "/experience/indoplus-mark.png",
  logoWidth: 176,
  logoHeight: 175,
  highlights: [
    "Built an internal HRMS platform with React, Node.js, and SQL featuring role-based access control (RBAC) across HR and employee workflows.",
    "Developed the MyJob React Native mobile recruitment application for job discovery, application tracking, and candidate updates.",
    "Engineered an OpenAI-powered recruitment chatbot and automated job-description (JD) parsing pipeline to streamline candidate screening.",
    "Deployed and maintained production services on AWS with reliable build pipelines and environment configuration.",
  ],
};
