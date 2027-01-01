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
    "Built an internal HRMS in React, Node.js, and SQL for attendance, payroll allocation, dashboards, and role-based access.",
    "Shipped MyJob, a React Native recruitment app with a React/Node.js web dashboard and SQL backend for recruiters and job seekers.",
    "Added OpenAI chat and job-description parsing to recruitment workflows and deployed production services on AWS.",
  ],
};
