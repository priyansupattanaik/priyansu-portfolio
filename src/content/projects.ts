export type Project = {
  slug: string;
  numeral: string;
  name: string;
  caption: string;
  role?: string;
  outcome?: string;
  tone: "cobalt" | "ice" | "mint";
  stack: string[];
  repo: string | null;
  live: string | null;
  caseStudy: boolean;
  cover: "copilot" | "vision" | "prompt" | readonly [string, string, string];
  preview?: string;
  logo?: string;
  logoLight?: boolean;
  scenes: { label: string; lines: string[] }[];
};

export const projects: Project[] = [
  {
    slug: "career-copilot",
    numeral: "01",
    name: "Career Copilot",
    caption:
      "Private career workspace for resume section checks, job-description scoring with exact keyword evidence, mock interviews, and skill-gap learning paths.",
    role: "Creator & Full-Stack AI Engineer",
    outcome: "4-pillar ATS scoring, live voice mock interviews, and verified skill-gap paths",
    tone: "cobalt",
    stack: ["React 19", "TypeScript", "Tailwind", "FastAPI", "Supabase", "Groq", "NVIDIA LLMs", "CrewAI"],
    repo: "https://github.com/priyansupattanaik/career-copilot",
    live: "https://careercopilotai.vercel.app/",
    caseStudy: true,
    cover: "copilot",
    logo: "/projects/projectLogos/career-copilot-logo-dark.svg",
    scenes: [
      {
        label: "What I built",
        lines: [
          "Upload a resume, confirm extracted sections, and score it against a job description with exact keyword evidence.",
          "Mock interviews with optional voice and YouTube learning paths from skill gaps.",
          "Job recommendations only from confirmed resume text.",
        ],
      },
      { label: "Links", lines: [] },
    ],
  },
  {
    slug: "vision-guard-ai",
    numeral: "02",
    name: "Vision Guard AI",
    caption:
      "Search CCTV footage in plain English with YOLO11 detection, BoT-SORT tracking, and an event graph that refuses unsupported claims.",
    role: "AI Systems Engineer",
    outcome: "Timestamped CCTV search via YOLO11 + BoT-SORT event graph with hallucination refusal",
    tone: "ice",
    stack: ["Python", "PyTorch", "Flask", "YOLO11", "BoT-SORT", "LangGraph"],
    repo: "https://github.com/priyansupattanaik/visionguard-VideoRAG",
    live: null,
    caseStudy: true,
    cover: "vision",
    logo: "/projects/projectLogos/vision-guard-logo-animated.svg",
    logoLight: true,
    scenes: [
      {
        label: "How it works",
        lines: [
          "YOLO11 detection + BoT-SORT tracking builds an event graph of movement, dwell, and zone changes with multimodal scene descriptions.",
          "LangGraph query planner returns timestamped frames/clips and refuses when evidence doesn't support the claim.",
        ],
      },
      { label: "Links", lines: [] },
    ],
  },
  {
    slug: "aegisnode",
    numeral: "03",
    name: "AegisNode",
    caption:
      "Windows CLI checking npm install pre-fetch against ~219,000 OSV malicious packages, paired with a Next.js typosquatting detector.",
    role: "Creator & Security Tooling Engineer",
    outcome: "Pre-fetch npm guard checking ~219K OSV malicious packages + typosquatting detector",
    tone: "mint",
    stack: ["aegisnode-cli", "Next.js", "npm", "OSV"],
    repo: "https://github.com/priyansupattanaik/aegis-node",
    live: "https://npm-aegisnode.vercel.app/",
    caseStudy: true,
    cover: ["Intercept npm install pre-fetch", "Check ~219,000 OSV blocklist", "Flag nonexistent or typo-squatted packages"],
    preview: "/projects/previews/aegisnode.webp",
    scenes: [
      {
        label: "How it works",
        lines: [
          "Windows CLI (aegisnode-cli) checks npm install before packages are fetched so an AI agent cannot install malicious or invented packages.",
          "Local blocklist of ~219,000 known-malicious packages refreshed from OSV, paired with a Next.js service flagging nonexistent, brand-new, or typo-squatted packages.",
        ],
      },
      { label: "Links", lines: [] },
    ],
  },
  {
    slug: "prompt-lab",
    numeral: "04",
    name: "Prompt LAB",
    caption:
      "Prompt assistant for coding agents that reads the open project, flags vague prompts, estimates wasted tokens, and rewrites prompts against real files and symbols.",
    role: "Creator & Developer Tools Engineer",
    outcome: "Symbol-aware prompt rewriter & VS Code extension with multi-provider LLM fallback",
    tone: "mint",
    stack: ["FastAPI", "SQLAlchemy", "LangGraph", "React", "VS Code Extension", "OpenRouter", "Groq", "NVIDIA"],
    repo: "https://github.com/priyansupattanaik/promptLAB",
    live: null,
    caseStudy: true,
    cover: "prompt",
    logo: "/projects/projectLogos/promptlab-icon-light.svg",
    logoLight: true,
    scenes: [
      {
        label: "How it works",
        lines: [
          "Reads the open project, flags vague prompts, estimates wasted tokens, and rewrites prompts against real files and symbols.",
          "FastAPI, SQLAlchemy, LangGraph, React front end, VS Code extension, and fallback across OpenRouter, Groq, and NVIDIA.",
        ],
      },
      { label: "Links", lines: [] },
    ],
  },
  {
    slug: "stockwise",
    numeral: "05",
    name: "Stockwise",
    caption:
      "Stock analysis platform with candlestick charts, SEC filings, screener CSV export, backtesting, and risk figures computed in a tested TypeScript package.",
    role: "Full-Stack & Quant Engineer",
    outcome: "Tested TypeScript risk engine (beta, Sharpe, VaR, Monte Carlo) grounding all AI answers",
    tone: "cobalt",
    stack: ["Fastify", "React", "Vite", "TypeScript", "Yahoo data"],
    repo: "https://github.com/priyansupattanaik/stockwise",
    live: null,
    caseStudy: true,
    cover: ["Compute beta, Sharpe, VaR, Monte Carlo", "Screen stocks and inspect SEC filings", "Answer AI queries from computed figures"],
    scenes: [
      {
        label: "How it works",
        lines: [
          "Dashboard, candlestick charts, SEC filings, screener with CSV export, watchlists, alerts, and backtesting.",
          "Risk figures (beta, Sharpe, max drawdown, VaR, Monte Carlo) computed in a tested TypeScript package; AI answers only from those numbers.",
        ],
      },
      { label: "Links", lines: [] },
    ],
  },
];

export function projectBySlug(slug: string) {
  return projects.find((item) => item.slug === slug);
}
