export type Project = {
  slug: string;
  numeral: string;
  name: string;
  caption: string;
  tone: "cobalt" | "ice" | "mint";
  stack: string[];
  repo: string | null;
  live: string | null;
  caseStudy: boolean;
  cover: "copilot" | "vision" | "prompt";
  logo: string;
  logoLight?: boolean;
  scenes: { label: string; lines: string[] }[];
};

export const projects: Project[] = [
  {
    slug: "career-copilot",
    numeral: "01",
    name: "Career Copilot",
    caption: "Helps a fresher check a resume, practice an interview, and look for a job.",
    tone: "cobalt",
    stack: ["Python", "FastAPI", "Firebase", "React", "CrewAI", "LLMs"],
    repo: "https://github.com/priyansupattanaik/career-copilot",
    live: "https://careercopilotai.vercel.app",
    caseStudy: true,
    cover: "copilot",
    logo: "/projects/projectLogos/career-copilot-logo-dark.svg",
    scenes: [
      {
        label: "What I built",
        lines: [
          "Check the resume text before it is scored.",
          "Keep the exact words from the resume as proof.",
          "Practice interviews, plan what to learn, and see job matches.",
        ],
      },
      { label: "Links", lines: [] },
    ],
  },
  {
    slug: "vision-guard-ai",
    numeral: "02",
    name: "Vision Guard AI",
    caption: "Find a saved moment in a video by describing it in everyday words.",
    tone: "ice",
    stack: ["Python", "YOLO", "vector database", "Gradio"],
    repo: "https://github.com/priyansupattanaik/visionguard-VideoRAG",
    live: null,
    caseStudy: true,
    cover: "vision",
    logo: "/projects/projectLogos/vision-guard-logo-animated.svg",
    logoLight: true,
    scenes: [
      {
        label: "Problem",
        lines: ["It will not claim something happened unless that moment was saved."],
      },
      {
        label: "What I built",
        lines: ["It looks through the video, saves each moment, and answers only from those saved moments."],
      },
      { label: "Links", lines: [] },
    ],
  },
  {
    slug: "prompt-lab",
    numeral: "03",
    name: "Prompt LAB",
    caption: "Turns a long request to an AI into a shorter one, so it costs less to run.",
    tone: "mint",
    stack: ["Python", "PostgreSQL", "SQLAlchemy", "Jinja2", "LLM APIs (NVIDIA Nemotron)"],
    repo: "https://github.com/priyansupattanaik/promptLAB",
    live: null,
    caseStudy: false,
    cover: "prompt",
    logo: "/projects/projectLogos/promptlab-icon-light.svg",
    logoLight: true,
    scenes: [],
  },
];

export function projectBySlug(slug: string) {
  return projects.find((item) => item.slug === slug);
}
