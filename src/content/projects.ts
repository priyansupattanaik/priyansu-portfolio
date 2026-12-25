export type ProjectCategory = "LLM & Agents" | "Vision & RAG" | "Security & Tools";

export type Project = {
  slug: string;
  numeral: string;
  name: string;
  caption: string;
  category: ProjectCategory;
  featured?: boolean;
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
    category: "LLM & Agents",
    featured: true,
    caption:
      "Private career workspace for resume section checks, job-description scoring with exact keyword evidence, mock interviews, and skill-gap learning paths.",
    tone: "cobalt",
    stack: ["React 19", "TypeScript", "Tailwind", "FastAPI", "Supabase", "Groq", "NVIDIA LLMs", "CrewAI"],
    repo: "https://github.com/priyansupattanaik/career-copilot",
    live: "https://careercopilotai.vercel.app/",
    caseStudy: true,
    cover: "copilot",
    preview: "/projects/previews/career-copilot.webp",
    logo: "/projects/projectLogos/career-copilot-logo-dark.svg",
    scenes: [
      {
        label: "HOW IT WORKS",
        lines: [
          "Upload a resume, confirm extracted sections, and score it against a job description with exact keyword evidence.",
          "Mock interviews with optional voice and YouTube learning paths generated from identified skill gaps.",
          "Job recommendations grounded strictly in confirmed resume text.",
        ],
      },
      { label: "Links", lines: [] },
    ],
  },
  {
    slug: "vision-guard-ai",
    numeral: "02",
    name: "Vision Guard AI",
    category: "Vision & RAG",
    featured: true,
    caption:
      "Search CCTV footage in plain English using YOLO11 detection, BoT-SORT tracking, and an event graph. Returns timestamped frames or clips and refuses when evidence doesn't support the claim.",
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
        label: "HOW IT WORKS",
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
    category: "Security & Tools",
    featured: true,
    caption:
      "Windows CLI that checks npm install before packages are fetched. The local blocklist covers ~219,000 known-malicious packages refreshed from OSV. A Next.js service flags nonexistent, brand-new, or typo-squatted packages.",
    tone: "mint",
    stack: ["aegisnode-cli", "Next.js", "npm", "OSV"],
    repo: "https://github.com/priyansupattanaik/aegis-node",
    live: "https://npm-aegisnode.vercel.app/",
    caseStudy: true,
    cover: ["Intercept npm install pre-fetch", "Check ~219,000 OSV blocklist", "Flag nonexistent or typo-squatted packages"],
    preview: "/projects/previews/aegisnode.webp",
    scenes: [
      {
        label: "HOW IT WORKS",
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
    category: "LLM & Agents",
    featured: true,
    caption:
      "Prompt assistant for coding agents that reads the open project, flags vague prompts, estimates wasted tokens, and rewrites prompts against real files and symbols.",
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
        label: "HOW IT WORKS",
        lines: [
          "Reads the open project, flags vague prompts, estimates wasted tokens, and rewrites prompts against real files and symbols.",
          "FastAPI, SQLAlchemy, LangGraph, React front end, VS Code extension, and fallback across OpenRouter, Groq, and NVIDIA.",
        ],
      },
      { label: "Links", lines: [] },
    ],
  },
  {
    slug: "composio-research-agent",
    numeral: "05",
    name: "Composio Research Agent",
    category: "LLM & Agents",
    caption:
      "Research pipeline that checked 100 SaaS apps across 10 categories for API style, login method, self-serve credentials, and MCP support with source links.",
    tone: "cobalt",
    stack: ["Python", "BeautifulSoup", "NVIDIA Nemotron"],
    repo: "https://github.com/priyansupattanaik/composio-research-agent",
    live: "https://priyansupattanaik.github.io/composio-research-agent/",
    caseStudy: true,
    cover: ["Check 100 SaaS apps across 10 categories", "Verify API, auth, and MCP support", "Publish linked findings as interactive report"],
    preview: "/projects/previews/composio-research-agent.webp",
    scenes: [
      {
        label: "HOW IT WORKS",
        lines: [
          "Checked 100 SaaS apps across 10 categories for integration feasibility: API style, login method, self-serve credentials, and MCP support.",
          "Every finding links to its source. The project includes tests, and the findings are published as an interactive report.",
        ],
      },
      { label: "Links", lines: [] },
    ],
  },
  {
    slug: "pdf-qa",
    numeral: "06",
    name: "PDF Q&A",
    category: "Vision & RAG",
    caption:
      "Upload a PDF and ask questions answered only from that file with page citations, powered by PyMuPDF extraction and a self-correcting LangGraph pipeline.",
    tone: "ice",
    stack: ["PyMuPDF", "LangGraph", "Streamlit", "FastAPI", "Chroma", "Pinecone"],
    repo: "https://github.com/priyansupattanaik/RAG-Based-AI-Chatbot",
    live: null,
    caseStudy: true,
    cover: ["Extract text, tables, and figures", "Retrieve and check relevance", "Verify grounding and cite pages"],
    scenes: [
      {
        label: "HOW IT WORKS",
        lines: [
          "PyMuPDF extracts text, tables, and figures; a LangGraph pipeline retrieves, checks relevance, checks grounding, and self-corrects.",
          "Supports local, Chroma, or Pinecone storage with Streamlit, FastAPI, and included tests.",
        ],
      },
      { label: "Links", lines: [] },
    ],
  },
  {
    slug: "resuscanner-ai",
    numeral: "07",
    name: "ResuScanner.AI",
    category: "Vision & RAG",
    caption:
      "Installable web app that reads a PDF resume in the browser, scores it against ATS and role criteria via server-side vector search, and computes the score in code.",
    tone: "cobalt",
    stack: ["React", "TypeScript", "Vite", "Netlify Functions", "Upstash Vector"],
    repo: "https://github.com/priyansupattanaik/resuscanner.ai",
    live: "https://resuscanner.netlify.app/",
    caseStudy: true,
    cover: ["Read PDF resume in browser", "Run server-side vector search", "Score ATS fit in code and list fixes"],
    preview: "/projects/previews/resuscanner-ai.webp",
    scenes: [
      {
        label: "HOW IT WORKS",
        lines: [
          "Reads a PDF resume in the browser and scores it against ATS and role criteria via server-side vector search.",
          "Score computed in code—skill coverage, role fit, experience, evidence of impact, ATS readability—and lists top fixes.",
        ],
      },
      { label: "Links", lines: [] },
    ],
  },
  {
    slug: "stockwise",
    numeral: "08",
    name: "Stockwise",
    category: "Security & Tools",
    caption:
      "Stock analysis platform with candlestick charts, SEC filings, screener CSV export, backtesting, and risk figures computed in a tested TypeScript package.",
    tone: "cobalt",
    stack: ["Fastify", "React", "Vite", "TypeScript", "Yahoo data"],
    repo: "https://github.com/priyansupattanaik/stockwise",
    live: null,
    caseStudy: true,
    cover: ["Compute beta, Sharpe, VaR, Monte Carlo", "Screen stocks and inspect SEC filings", "Answer AI queries from computed figures"],
    scenes: [
      {
        label: "HOW IT WORKS",
        lines: [
          "Dashboard, candlestick charts, SEC filings, screener with CSV export, watchlists, alerts, and backtesting.",
          "Risk figures (beta, Sharpe, max drawdown, VaR, Monte Carlo) computed in a tested TypeScript package; AI answers only from those numbers.",
        ],
      },
      { label: "Links", lines: [] },
    ],
  },
  {
    slug: "job-mapper",
    numeral: "09",
    name: "Job Mapper",
    category: "Security & Tools",
    caption:
      "Map-first job search aggregating Greenhouse, Lever, Remotive, Arbeitnow, and USAJobs with deduplicated, geocoded listings and checked Leaflet filters.",
    tone: "ice",
    stack: ["Next.js", "TypeScript", "Zod", "Leaflet", "Postgres", "SQLite"],
    repo: "https://github.com/priyansupattanaik/jobmapper",
    live: null,
    caseStudy: true,
    cover: ["Aggregate and dedupe 5 job boards", "Geocode listings with source links", "Parse queries into checked Leaflet filters"],
    scenes: [
      {
        label: "HOW IT WORKS",
        lines: [
          "Aggregates Greenhouse, Lever, Remotive, Arbeitnow, and USAJobs; deduped, located, with a source link on every job.",
          "Queries like \"Python developer in Mumbai within 10 km\" become a checked Leaflet filter.",
        ],
      },
      { label: "Links", lines: [] },
    ],
  },
  {
    slug: "ai-toolbox",
    numeral: "10",
    name: "AI ToolBox",
    category: "LLM & Agents",
    caption:
      "Live directory of 808 AI tools across 20 categories maintained from a Google Sheet, with search, filtering, and NVIDIA model recommendations.",
    tone: "mint",
    stack: ["React", "Vite", "Netlify Function", "Google Sheet", "NVIDIA"],
    repo: "https://github.com/priyansupattanaik/aitoolbox",
    live: "https://aitoolsbox.netlify.app/",
    caseStudy: true,
    cover: ["Sync 808 tools from Google Sheet", "Search and filter 20 categories", "Recommend tools with NVIDIA model"],
    preview: "/projects/previews/ai-toolbox.webp",
    scenes: [
      {
        label: "HOW IT WORKS",
        lines: [
          "Maintained from a Google Sheet and served by a Netlify Function covering 808 AI tools in 20 categories.",
          "Search, filter, or describe a need and an NVIDIA model recommends from the catalogue.",
        ],
      },
      { label: "Links", lines: [] },
    ],
  },
];

export function projectBySlug(slug: string) {
  return projects.find((item) => item.slug === slug);
}
