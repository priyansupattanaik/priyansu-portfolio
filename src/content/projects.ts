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
  cover: "copilot" | "vision" | "prompt" | readonly [string, string, string];
  preview?: string;
  logo?: string;
  logoLight?: boolean;
};

export const projects: Project[] = [
  {
    slug: "career-copilot",
    numeral: "01",
    name: "Career Copilot",
    caption:
      "Private career workspace for 4-pillar ATS scoring, exact keyword evidence, live voice mock interviews, and skill-gap study paths.",
    role: "Creator & Full-Stack AI Engineer",
    outcome: "4-pillar ATS scoring, live voice mock interviews, and verified skill-gap paths",
    tone: "cobalt",
    stack: ["React 19", "TypeScript", "Tailwind", "FastAPI", "Supabase", "Groq", "NVIDIA LLMs", "CrewAI"],
    repo: "https://github.com/priyansupattanaik/career-copilot",
    live: "https://careercopilotai.vercel.app/",
    cover: "copilot",
    logo: "/projects/projectLogos/career-copilot-logo-dark.svg",
  },
  {
    slug: "vision-guard-ai",
    numeral: "02",
    name: "Vision Guard AI",
    caption:
      "Plain-English CCTV search using YOLO11 detection, BoT-SORT tracking, and an event graph that refuses unsupported claims.",
    role: "AI Systems Engineer",
    outcome: "Timestamped CCTV search via YOLO11 + BoT-SORT event graph with hallucination refusal",
    tone: "ice",
    stack: ["Python", "PyTorch", "Flask", "YOLO11", "BoT-SORT", "LangGraph"],
    repo: "https://github.com/priyansupattanaik/visionguard-VideoRAG",
    live: null,
    cover: "vision",
    logo: "/projects/projectLogos/vision-guard-logo-animated.svg",
    logoLight: true,
  },
  {
    slug: "aegisnode",
    numeral: "03",
    name: "AegisNode",
    caption:
      "Windows CLI that checks npm install pre-fetch against ~219,000 OSV malicious packages, paired with a Next.js typosquatting detector.",
    role: "Creator & Security Tooling Engineer",
    outcome: "Pre-fetch npm guard checking ~219K OSV malicious packages + typosquatting detector",
    tone: "mint",
    stack: ["aegisnode-cli", "Next.js", "npm", "OSV"],
    repo: "https://github.com/priyansupattanaik/aegis-node",
    live: "https://npm-aegisnode.vercel.app/",
    cover: ["Intercept npm install pre-fetch", "Check ~219,000 OSV blocklist", "Flag nonexistent or typo-squatted packages"],
    preview: "/projects/previews/aegisnode.webp",
    logo: "/projects/projectLogos/aegisnode-logo.svg",
  },
  {
    slug: "prompt-lab",
    numeral: "04",
    name: "Prompt LAB",
    caption:
      "IDE companion that reads open files and symbols to flag vague coding-agent prompts, estimate wasted tokens, and rewrite them.",
    role: "Creator & Developer Tools Engineer",
    outcome: "Symbol-aware prompt rewriter & VS Code extension with multi-provider LLM fallback",
    tone: "mint",
    stack: ["FastAPI", "SQLAlchemy", "LangGraph", "React", "VS Code Extension", "OpenRouter", "Groq", "NVIDIA"],
    repo: "https://github.com/priyansupattanaik/promptLAB",
    live: null,
    cover: "prompt",
    logo: "/projects/projectLogos/promptlab-icon-light.svg",
    logoLight: true,
  },
  {
    slug: "stockwise",
    numeral: "05",
    name: "Stockwise",
    caption:
      "Tested TypeScript risk engine (beta, Sharpe, VaR, Monte Carlo) behind candlestick charts, SEC filings, and backtesting.",
    role: "Full-Stack & Quant Engineer",
    outcome: "Tested TypeScript risk engine (beta, Sharpe, VaR, Monte Carlo) grounding all AI answers",
    tone: "cobalt",
    stack: ["Fastify", "React", "Vite", "TypeScript", "Yahoo data"],
    repo: "https://github.com/priyansupattanaik/stockwise",
    live: null,
    cover: ["Compute beta, Sharpe, VaR, Monte Carlo", "Screen stocks and inspect SEC filings", "Answer AI queries from computed figures"],
    logo: "/projects/projectLogos/stockwise-logo.svg",
  },
];
