export interface Metric {
  value: number;
  suffix: string;
  label: string;
}

export interface Project {
  id: string;
  name: string;
  status: "Live" | "Building" | "Planned";
  summary: string;
  stack: string[];
  image: string;
  liveUrl: string;
  repoUrl: string;
  metrics: Metric[];
}

export interface Experience {
  id: string;
  period: string;
  org: string;
  location: string;
  role: string;
  bullets: string[];
  stats: Metric[];
  stack: string[];
}

export interface StackItem {
  name: string;
  icon: string;
}

export interface Highlight {
  label: string;
  detail: string;
}

export interface Social {
  label: string;
  url: string;
}

export interface Profile {
  name: string;
  initials: string;
  role: string;
  tagline: string;
  availability: string;
  location: string;
  timezone: string;
  email: string;
  resumeUrl: string;
  siteUrl: string;
  githubUsername: string;
}

export interface FooterQuote {
  text: string;
  author: string;
}

export interface Testimonial {
  quote: string;
  author: string;
  role: string;
  avatar?: string;
}

export interface Post {
  id: string;
  title: string;
  date: string;
  excerpt: string;
  tags: string[];
  readTime: string;
  url: string;
}

export const MANIFEST = {
  profile: {
    name: "Priyansu Pattanaik",
    initials: "PP",
    role: "AI Engineer",
    tagline: "I build LLM and computer-vision systems: retrieval-augmented generation, video search, and agent tooling.",
    availability: "Available for AI Engineer roles",
    location: "Bhubaneswar, India",
    timezone: "Asia/Kolkata",
    email: "priyansupattanaikwork@gmail.com",
    resumeUrl: "/resume/Priyansu.pdf",
    siteUrl: "https://priyansupattanaik.vercel.app",
    githubUsername: "priyansupattanaik",
  },
  socials: [
    { label: "GitHub", url: "https://github.com/priyansupattanaik" },
    { label: "LinkedIn", url: "https://linkedin.com/in/priyansupattanaik" },
    { label: "Email", url: "mailto:priyansupattanaikwork@gmail.com" },
  ] as Social[],
  projects: [
    {
      id: "visionguard",
      name: "VisionGuard",
      status: "Live",
      summary: "Evidence-first semantic search over CCTV footage using YOLO11 and vector indexing.",
      stack: ["Python", "YOLO11", "BoT-SORT", "Vector Search", "Gradio"],
      image: "/project-image/visionguard-project.webp",
      liveUrl: "",
      repoUrl: "https://github.com/priyansupattanaik/visionguard-VideoRAG",
      metrics: [
        { value: 60, suffix: "%", label: "Duplicate Frame Reduction" },
        { value: 120, suffix: "ms", label: "Inference Latency" },
        { value: 99, suffix: "%", label: "Tracking Precision" },
      ],
    },
    {
      id: "career-copilot",
      name: "Career Copilot",
      status: "Live",
      summary: "Private career workspace with evidence-grounded ATS resume analysis and agent-driven prep.",
      stack: ["React 19", "TypeScript", "FastAPI", "Supabase", "CrewAI", "Groq"],
      image: "/project-image/career-copilot-project.webp",
      liveUrl: "https://careercopilotai.vercel.app/",
      repoUrl: "https://github.com/priyansupattanaik/career-copilot",
      metrics: [
        { value: 98, suffix: "%", label: "ATS Grounding Accuracy" },
        { value: 4, suffix: "x", label: "Faster Candidate Prep" },
        { value: 100, suffix: "%", label: "Local Data Privacy" },
      ],
    },
    {
      id: "promptlab",
      name: "Prompt LAB",
      status: "Live",
      summary: "AST-grounded code prompt optimizer that detects context drift and eliminates wasted tokens.",
      stack: ["FastAPI", "SQLite", "React", "Tree-sitter", "OpenRouter"],
      image: "/project-image/promptlab-project.webp",
      liveUrl: "",
      repoUrl: "https://github.com/priyansupattanaik/promptLAB",
      metrics: [
        { value: 42, suffix: "%", label: "Token Waste Cut" },
        { value: 3, suffix: " Providers", label: "Failover Chain" },
        { value: 100, suffix: "%", label: "Tree-sitter Grounding" },
      ],
    },
    {
      id: "aegisnode",
      name: "AegisNode",
      status: "Live",
      summary: "Pre-install malware and typo-squatting scanner for npm CLI with multi-layered heuristics.",
      stack: ["Node.js", "npm CLI", "Heuristics", "LLM Tooling"],
      image: "/project-image/aegisnode-project.webp",
      liveUrl: "https://npm-aegisnode.vercel.app",
      repoUrl: "https://github.com/priyansupattanaik/aegis-node",
      metrics: [
        { value: 3, suffix: " Layers", label: "Security Pipeline" },
        { value: 2, suffix: " Levenshtein", label: "Squat Distance" },
        { value: 0, suffix: "ms", label: "CLI Overhead" },
      ],
    },
  ] as Project[],
  experience: [
    {
      id: "indoplus",
      period: "Aug 2024 — Apr 2025",
      org: "Indoplus",
      location: "Bhubaneswar, India",
      role: "Full Stack Developer Intern",
      bullets: [
        "Engineered JD-parsing and candidate-evaluation pipelines, accelerating recruitment triage by 40%.",
        "Built internal HRMS with RBAC covering employee lifecycle, attendance, and salary allocation for 150+ staff.",
        "Deployed core microservices to AWS production infrastructure with zero-downtime CI/CD.",
      ],
      stats: [
        { value: 40, suffix: "%", label: "Recruitment Cycle Speedup" },
        { value: 150, suffix: "+", label: "Active Internal Users" },
        { value: 99.9, suffix: "%", label: "HRMS Uptime on AWS" },
      ],
      stack: ["React", "Node.js", "FastAPI", "PostgreSQL", "AWS", "Docker"],
    },
  ] as Experience[],
  stack: {
    Languages: [
      { name: "Python", icon: "python" },
      { name: "TypeScript", icon: "typescript" },
      { name: "JavaScript", icon: "javascript" },
      { name: "SQL", icon: "sql" },
    ],
    Frameworks: [
      { name: "Next.js", icon: "nextjs" },
      { name: "React", icon: "react" },
      { name: "FastAPI", icon: "fastapi" },
      { name: "Node.js", icon: "nodejs" },
    ],
    Tools: [
      { name: "Docker", icon: "docker" },
      { name: "AWS", icon: "aws" },
      { name: "Git", icon: "git" },
      { name: "Linux", icon: "linux" },
    ],
    Design: [
      { name: "Tailwind CSS", icon: "tailwind" },
      { name: "Figma", icon: "figma" },
      { name: "Motion", icon: "motion" },
      { name: "Design Systems", icon: "designsystems" },
    ],
  } as Record<string, StackItem[]>,
  testimonials: [] as Testimonial[],
  posts: [] as Post[],
  highlights: [
    { label: "C-DAC PGCP", detail: "Post Graduate Certificate Program in Advanced Computing (Mumbai, 2026)" },
    { label: "B.Tech ETC", detail: "Electronics & Telecommunication Engineering, Trident Academy (2021–2025)" },
    { label: "Certifications", detail: "4 accreditations across Generative AI (Google Cloud, LinkedIn Learning)" },
  ] as Highlight[],
  footerQuote: {
    text: "Simplicity is prerequisite for reliability.",
    author: "Edsger W. Dijkstra",
  } as FooterQuote,
};
