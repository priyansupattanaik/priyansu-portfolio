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
  logo?: string;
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
  {
    slug: "composio-research-agent",
    numeral: "04",
    name: "Composio Research Agent",
    caption: "Researches SaaS APIs and checks the evidence behind proposed Composio integrations.",
    tone: "cobalt",
    stack: ["Python", "HTTPX", "Beautiful Soup", "Jinja2"],
    repo: "https://github.com/priyansupattanaik/composio-research-agent",
    live: "https://priyansupattanaik.github.io/composio-research-agent/",
    caseStudy: true,
    cover: ["Collect source evidence", "Verify integration details", "Publish the findings"],
    logo: "/projects/projectLogos/composio-research.svg",
    logoLight: true,
    scenes: [
      {
        label: "What I built",
        lines: [
          "Collects search results and source pages for an integration feasibility study.",
          "Checks source URLs and compares authentication and MCP findings against the collected evidence.",
          "Generates an interactive report from the verified dataset.",
        ],
      },
      { label: "Links", lines: [] },
    ],
  },
  {
    slug: "pdf-qa",
    numeral: "05",
    name: "PDF Q&A",
    caption: "Answers questions about an uploaded PDF and cites the pages behind the answer.",
    tone: "ice",
    stack: ["Python", "PyMuPDF", "LangGraph", "Streamlit", "FastAPI"],
    repo: "https://github.com/priyansupattanaik/RAG-Based-AI-Chatbot",
    live: null,
    caseStudy: true,
    cover: ["Extract PDF content", "Retrieve relevant passages", "Check answers and cite pages"],
    logo: "/projects/projectLogos/pdf-qa.svg",
    logoLight: true,
    scenes: [
      {
        label: "What I built",
        lines: [
          "Extracts text, tables, and figures from the PDF the user uploads.",
          "Uses LangGraph to retrieve passages, check relevance, and validate answers against the retrieved text.",
          "Offers a Streamlit interface and a FastAPI backend.",
        ],
      },
      { label: "Links", lines: [] },
    ],
  },
  {
    slug: "hr-attrition-prediction",
    numeral: "06",
    name: "HR Attrition Prediction",
    caption: "A CDAC pair project that trains a model to estimate employee attrition risk from HR data.",
    tone: "mint",
    stack: ["Python", "pandas", "scikit-learn", "imbalanced-learn", "Flask", "Streamlit"],
    repo: "https://github.com/priyansupattanaik/CDAC_pml_project_HREmployeeAttritionPrediction",
    live: null,
    caseStudy: true,
    cover: ["Prepare HR records", "Balance the training data", "Estimate attrition risk"],
    logo: "/projects/projectLogos/hr-attrition.svg",
    logoLight: true,
    scenes: [
      {
        label: "How it works",
        lines: [
          "Prepares the HR dataset by removing duplicates, imputing missing values, and encoding categorical features.",
          "Applies SMOTE to the training split before fitting a random forest.",
          "Exposes predictions through a Flask API and provides a Streamlit dashboard.",
        ],
      },
      { label: "Links", lines: [] },
    ],
  },
  {
    slug: "forestguard",
    numeral: "07",
    name: "ForestGuard",
    caption: "Classifies environmental audio as wildlife or a potential threat using a PyTorch CNN.",
    tone: "mint",
    stack: ["Python", "PyTorch", "Librosa", "Gradio"],
    repo: "https://github.com/priyansupattanaik/CDAC_dnn_project_ForestGuard",
    live: null,
    caseStudy: true,
    cover: ["Upload an audio clip", "Generate a mel spectrogram", "Classify the sound"],
    logo: "/projects/projectLogos/forestguard.svg",
    logoLight: true,
    scenes: [
      {
        label: "How it works",
        lines: [
          "Converts uploaded audio into a mel spectrogram with Librosa, then pads or trims it to the expected input length.",
          "Runs a PyTorch convolutional model and shows wildlife and threat probabilities in Gradio.",
        ],
      },
      { label: "Links", lines: [] },
    ],
  },
  {
    slug: "repomind",
    numeral: "08",
    name: "RepoMind AI",
    caption: "Scans a GitHub repository locally and writes a Markdown report on its structure and dependencies.",
    tone: "ice",
    stack: ["Python", "FastAPI", "LangGraph (optional)", "Chroma (optional)"],
    repo: "https://github.com/priyansupattanaik/repomind",
    live: null,
    caseStudy: true,
    cover: ["Read the repository", "Inspect files and dependencies", "Write a Markdown report"],
    logo: "/projects/projectLogos/repomind.svg",
    logoLight: true,
    scenes: [
      {
        label: "How it works",
        lines: [
          "Accepts a GitHub URL through FastAPI, clones the repository locally, and parses its files.",
          "Runs dependency analysis and static checks, builds a local retrieval index, and writes a Markdown report.",
        ],
      },
      { label: "Links", lines: [] },
    ],
  },
  {
    slug: "job-mapper",
    numeral: "09",
    name: "Job Mapper",
    caption: "Maps job listings from source feeds and turns plain-language searches into structured filters.",
    tone: "cobalt",
    stack: ["Next.js", "TypeScript", "Leaflet", "Zod", "PostgreSQL"],
    repo: "https://github.com/priyansupattanaik/jobmapper",
    live: null,
    caseStudy: true,
    cover: ["Collect source listings", "Geocode and group jobs", "Explore results on a map"],
    logo: "/projects/projectLogos/job-mapper.svg",
    logoLight: true,
    scenes: [
      {
        label: "How it works",
        lines: [
          "Runs an ingestion pipeline for source connectors, geocoding, and duplicate detection.",
          "Validates interpreted search filters and uses Leaflet to display geocoded results.",
          "Keeps links to the original listings so people can review them at the source.",
        ],
      },
      { label: "Links", lines: [] },
    ],
  },
];

export function projectBySlug(slug: string) {
  return projects.find((item) => item.slug === slug);
}
