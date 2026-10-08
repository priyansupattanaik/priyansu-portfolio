// Single source of truth for all page content.
// Components render from this file only.

export type FeaturedProject = {
  id: string;
  name: string;
  summary: string;
  bullets: readonly string[];
  stack: string;
  image: string | null;
  imageWidth?: number;
  imageHeight?: number;
  imageAlt?: string;
  links: {
    live?: string;
    code?: string;
    architecture?: string;
  };
  icon?: string;
};

export const FEATURED_PROJECTS: readonly FeaturedProject[] = [
  {
    id: "visionguard",
    name: "VisionGuard",
    summary: "Evidence-first semantic search over CCTV footage.",
    bullets: [
      "Removes exact duplicate frames, then detects and tracks with YOLO11 + BoT-SORT.",
      "Multimodal semantic stage, event graph and vector indexes return timestamped clips as evidence.",
    ],
    stack: "Python · YOLO11 · BoT-SORT · Vector search · Gradio",
    image: "/project-image/visionguard-project.webp",
    imageWidth: 1376,
    imageHeight: 768,
    imageAlt: "VisionGuard screenshot",
    links: {
      code: "https://github.com/priyansupattanaik/visionguard-VideoRAG",
      architecture: "/architecture/vision-guard.dataflow.html",
    },
    icon: "visionguard",
  },
  {
    id: "career-copilot",
    name: "Career Copilot",
    summary: "Private career workspace with evidence-grounded resume analysis.",
    bullets: [
      "ATS scoring that shows the exact keyword evidence behind every score.",
      "Mock interviews, YouTube learning paths and job matching, run by CrewAI agents on Groq with NVIDIA fallback.",
    ],
    stack: "React 19 · TypeScript · FastAPI · Supabase (Postgres, Auth, Storage) · CrewAI · Groq",
    image: "/project-image/career-copilot-project.webp",
    imageWidth: 1280,
    imageHeight: 720,
    imageAlt: "Career Copilot screenshot",
    links: {
      live: "https://careercopilotai.vercel.app/",
      code: "https://github.com/priyansupattanaik/career-copilot",
      architecture: "/architecture/career-copilot.dataflow.html",
    },
    icon: "career-copilot",
  },
  {
    id: "quickdesk",
    name: "QuickDesk",
    summary: "Internal helpdesk that classifies tickets and drafts replies from the knowledge base.",
    bullets: [
      "Groq LLM classifies incoming tickets; LangChain + Chroma (MiniLM embeddings) draft answers from KB articles.",
      "Role-based access with JWT and bcrypt, and a live agent queue over server-sent events.",
    ],
    stack: "React · Vite · FastAPI · PostgreSQL · LangChain · Chroma",
    image: null,
    imageWidth: 1600,
    imageHeight: 1000,
    imageAlt: "QuickDesk screenshot",
    links: {
      code: "https://github.com/priyansupattanaik/QuickDesk",
    },
    icon: "quickdesk",
  },
  {
    id: "promptlab",
    name: "Prompt LAB",
    summary: "Checks whether a coding prompt matches the open project, estimates wasted tokens, and rewrites it against real files and symbols.",
    bullets: [
      "Parses the codebase with Tree-sitter and AST analysis to ground every rewrite.",
      "LLM provider chain across OpenRouter, Groq and NVIDIA.",
    ],
    stack: "FastAPI · SQLite · React · Tree-sitter",
    image: "/project-image/promptlab-project.webp",
    imageWidth: 1376,
    imageHeight: 768,
    imageAlt: "Prompt LAB screenshot",
    links: {
      code: "https://github.com/priyansupattanaik/promptLAB",
      architecture: "/architecture/prompt-lab.dataflow.html",
    },
    icon: "promptlab",
  },
  {
    id: "aegisnode",
    name: "AegisNode CLI",
    summary: "Intercepts npm install and blocks hallucinated or typosquatted packages suggested by AI coding agents.",
    bullets: [
      "Three layers: local blocklist, cloud heuristics (registry 404, new + low-download packages, Levenshtein distance ≤ 2), then LLM-readable stderr.",
      "Published on npm as aegisnode-cli.",
    ],
    stack: "Node.js · npm CLI · Heuristics · LLM tooling",
    image: "/project-image/aegisnode-project.webp",
    imageWidth: 1280,
    imageHeight: 720,
    imageAlt: "AegisNode CLI screenshot",
    links: {
      live: "https://npm-aegisnode.vercel.app",
      code: "https://github.com/priyansupattanaik/aegis-node",
      architecture: "/architecture/aegis-node.dataflow.html",
    },
    icon: "aegisnode",
  },
] as const;

export type MoreProject = {
  id: string;
  name: string;
  description: string;
  stack: string;
  links?: {
    live?: string;
    code?: string;
  };
};

export const MORE_PROJECTS: readonly MoreProject[] = [
  {
    id: "resume-scanner",
    name: "Resume Scanner",
    description: "Upload a resume to analyze structure, keywords, formatting, and readability metrics.",
    stack: "Python · Streamlit · Text Analysis",
    links: {
      live: "https://resuscanner.netlify.app",
      code: "https://github.com/priyansupattanaik/resuscanner.ai",
    },
  },
  {
    id: "vitamin",
    name: "Vitamin Deficiency Detection",
    description: "Image analysis pipeline to detect visual patterns and indicators from photographic samples.",
    stack: "Python · OpenCV · NumPy · Data Processing",
    links: {},
  },
  {
    id: "peerdrop",
    name: "Peer Drop",
    description: "Offline-first peer-to-peer file sharing in the browser.",
    stack: "WebRTC · PeerJS · Web Bluetooth · WebSocket",
    links: {
      live: "https://peer-drop.netlify.app/",
      code: "https://github.com/priyansupattanaik/peerdrop",
    },
  },
  {
    id: "meteordrift",
    name: "Meteor Drift",
    description: "Hand-gesture game: steer a rocket and dodge meteors.",
    stack: "TypeScript · OpenCV · JavaScript",
    links: {
      live: "https://meteordrift.netlify.app/",
    },
  },
] as const;

export const EXPERIENCE = [
  {
    id: "exp-indoplus",
    role: "Full Stack Developer Intern",
    org: "Indoplus",
    location: "Bhubaneswar",
    dates: "Aug 2024 – Apr 2025",
    bullets: [
      "Engineered JD-parsing and candidate-evaluation pipelines to streamline recruitment workflows.",
      "Built an internal HRMS with RBAC covering employee management, attendance, salary allocation, and dashboards, deployed on AWS.",
    ],
  },
] as const;

export const EDUCATION = [
  {
    id: "edu-pgcp",
    degree: "PG Certificate Program in Advanced Computing (PGCP)",
    school: "C-DAC",
    location: "Mumbai",
    dates: "Feb 2026 – Aug 2026",
  },
  {
    id: "edu-btech",
    degree: "B.Tech, Electronics & Telecommunication Engineering",
    school: "Trident Academy of Technology",
    location: "Bhubaneswar",
    dates: "2021 – 2025",
  },
] as const;

export const SKILLS = [
  {
    group: "LLM & RAG",
    icon: "llm",
    items: ["LangChain", "CrewAI", "Chroma", "embeddings", "Groq / NVIDIA / OpenRouter APIs", "prompt engineering"],
  },
  {
    group: "Computer vision",
    icon: "vision",
    items: ["YOLO11", "BoT-SORT", "OpenCV"],
  },
  {
    group: "Backend",
    icon: "backend",
    items: ["Python", "FastAPI", "Node.js", "PostgreSQL", "Supabase", "SQLite"],
  },
  {
    group: "Frontend",
    icon: "frontend",
    items: ["React", "TypeScript", "Tailwind CSS"],
  },
  {
    group: "Tools",
    icon: "tools",
    items: ["Git", "Docker", "AWS", "Linux", "GitHub Actions"],
  },
] as const;

export const CERTIFICATIONS = [
  {
    id: "cert-gen-ai-google",
    title: "Introduction to Generative AI",
    issuer: "Google Cloud via Coursera",
    year: "2024",
    url: "https://coursera.org/verify/F7L29BV6YLSS",
  },
  {
    id: "cert-prompt-eng",
    title: "Introduction to Prompt Engineering for Generative AI",
    issuer: "LinkedIn Learning",
    year: "2024",
    url: "https://www.linkedin.com/learning/certificates/b200d9c03224cc567fd9a78a6ba0e8b93b86797eb748f9b6da96cf7057d3c296?trk=share_certificate",
  },
  {
    id: "cert-intro-ai",
    title: "Introduction to Artificial Intelligence",
    issuer: "LinkedIn Learning",
    year: "2024",
    url: "https://www.linkedin.com/learning/certificates/bf3439734d5edbeb764f2d704efc915d0d95f762f2aa70108779235e45fe3c44?trk=share_certificate",
  },
  {
    id: "cert-ai-productivity",
    title: "AI Productivity Hacks to Reimagine Your Workday and Career",
    issuer: "LinkedIn Learning",
    year: "2024",
    url: "https://www.linkedin.com/learning/certificates/c6e34a8a8b78f06e9910cc1fad85614ea2c10ee83a0610a471920527e1d98dab?trk=share_certificate",
  },
] as const;

export const PROFILE = {
  name: "Priyansu Pattanaik",
  role: "AI Engineer",
  status: "Open to AI Engineer roles",
  tagline:
    "I build LLM and computer-vision systems: retrieval-augmented generation, video search, and agent tooling, shipped with Python, FastAPI and React.",
  email: "priyansupattanaikwork@gmail.com",
  resumeUrl: "/resume/Priyansu.pdf",
  socials: {
    github: "https://github.com/priyansupattanaik",
    linkedin: "https://linkedin.com/in/priyansupattanaik",
    email: "mailto:priyansupattanaikwork@gmail.com",
  },
} as const;

export const ABOUT = {
  paragraphs: [
    "I'm an AI engineer focused on retrieval, LLM applications and computer vision. I like turning messy inputs (video, resumes, support tickets, codebases) into systems that return grounded, checkable answers.",
    "I hold a B.Tech in Electronics & Telecommunication and completed C-DAC's PG Certificate in Advanced Computing in 2026. Before that I built HRMS and recruitment tooling as a full-stack intern at Indoplus.",
  ],
} as const;

export const CONTACT = {
  heading: "Let's talk about an AI engineering role.",
} as const;

export const NAV = [
  { id: "work", label: "Work" },
  { id: "experience", label: "Experience" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
] as const;

// ---------------------------------------------------------------------------
// manixh-style rebuild additions
// ---------------------------------------------------------------------------
export const HERO = {
  handle: '@priyansupattanaik',
  location: 'India',
  siteUrl: 'https://priyansupattanaik.vercel.app',
  githubUser: 'priyansupattanaik',
  githubHandle: '@priyansupattanaik',
  linkedinHandle: 'in/priyansupattanaik',
} as const;

// Phrases highlighted (white, 600) inside the three hero bio lines:
// line 1 = PROFILE.tagline, line 2 = ABOUT.paragraphs[0], line 3 = ABOUT.paragraphs[1].
export const BIO_HIGHLIGHTS: readonly [string, string, string] = [
  'LLM and computer-vision systems',
  'retrieval, LLM applications and computer vision',
  "C-DAC's PG Certificate in Advanced Computing",
];

export const CERTIFICATIONS_SUMMARY = '4 certifications · Google Cloud, LinkedIn Learning';

export type TimelineItem = {
  id: string;
  company: string;
  role: string;
  dates: string;
  location: string;
  monogram: string;
  url?: string;
  bullets: string[];
};

export const TIMELINE_EXPERIENCE: TimelineItem[] = [
  {
    id: 'indoplus',
    company: 'Indoplus',
    role: 'Full Stack Developer Intern',
    dates: 'Aug 2024 – Apr 2025',
    location: 'Bhubaneswar',
    monogram: 'IN',
    bullets: [EXPERIENCE[0].bullets[0], EXPERIENCE[0].bullets[1]],
  },
];

export const TIMELINE_EDUCATION: TimelineItem[] = [
  {
    id: 'cdac',
    company: 'C-DAC Mumbai',
    role: 'PGCP · Advanced Computing',
    dates: 'Feb 2026 – Aug 2026',
    location: 'Mumbai',
    monogram: 'CD',
    bullets: [],
  },
  {
    id: 'trident',
    company: 'Trident Academy of Technology',
    role: 'B.Tech · ETC',
    dates: '2021 – 2025',
    location: 'Bhubaneswar',
    monogram: 'TA',
    bullets: [],
  },
];

// Skills marquee rows: row 1 = LLM & RAG + Computer vision + Backend, row 2 = Frontend + Tools.
export const SKILL_ROWS: { top: string[]; bottom: string[] } = {
  top: SKILLS.slice(0, 3).flatMap((g) => [...g.items]),
  bottom: SKILLS.slice(3, 5).flatMap((g) => [...g.items]),
};

