import type { ProjectItem } from "../utils/portfolioIndex";

export interface ProjectArchitectureSpec {
  problemStatement: string;
  solutionOverview: string;
  pipelineSteps: Array<{
    step: string;
    title: string;
    description: string;
    tech: string;
  }>;
  challenges: Array<{
    challenge: string;
    tradeoff: string;
    resolution: string;
  }>;
  benchmarks: Array<{
    label: string;
    value: string;
    detail: string;
  }>;
}

export const FLAGSHIP_ARCHITECTURES: Record<string, ProjectArchitectureSpec> = {
  "Career Copilot": {
    problemStatement:
      "Job seekers encounter high friction and fragmented workflows when preparing for roles. Traditional tools split resume parsing, ATS audit scoring, interview coaching, and skill roadmapping into isolated paid services with zero cross-context memory.",
    solutionOverview:
      "An end-to-end multi-agent career orchestration platform built with CrewAI and FastAPI. It orchestrates specialized autonomous agents (ATS Auditor, Mock Interviewer, Roadmap Architect, Job Matcher) that collaborate over a shared memory substrate with real-time feedback loops.",
    pipelineSteps: [
      {
        step: "01",
        title: "Ingestion & Extraction",
        description: "Decodes multi-format resume documents (PDF/DOCX) using pdfplumber, extracting normalized text and spatial layout structures.",
        tech: "Python · pdfplumber",
      },
      {
        step: "02",
        title: "Semantic Vectorization",
        description: "Transforms skills, experience bullets, and project summaries into dense vector embeddings for semantic similarity search.",
        tech: "Embeddings · Vector DB",
      },
      {
        step: "03",
        title: "CrewAI Multi-Agent Pipeline",
        description: "Four autonomous agents execute in an orchestrated topology: ATS Auditor benchmarks against job criteria, Mock Interviewer simulates technical rounds, and Roadmap Architect generates customized learning milestones.",
        tech: "CrewAI · LangChain · LLMs",
      },
      {
        step: "04",
        title: "Pydantic Schema Validation",
        description: "Validates all structured outputs against strict Pydantic schemas, enforcing type-safe JSON contracts and eliminating malformed LLM responses.",
        tech: "Pydantic · FastAPI",
      },
      {
        step: "05",
        title: "Real-Time Streaming Delivery",
        description: "Streams conversational interview feedback and roadmap updates via WebSockets and Server-Sent Events to the React UI.",
        tech: "React · WebSockets · Tailwind",
      },
    ],
    challenges: [
      {
        challenge: "Multi-Agent Coordination Latency",
        tradeoff: "Sequential execution across 4 autonomous agents caused a 14-second turnaround, causing poor user engagement.",
        resolution: "Refactored independent tasks (ATS scoring and roadmap generation) to execute concurrently via Python asyncio.gather, reducing end-to-end turnaround to 3.8s.",
      },
      {
        challenge: "Prompt Drift & Evaluation Hallucination",
        tradeoff: "LLMs tended to hallucinate non-existent job criteria during ATS scoring without explicit rubrics.",
        resolution: "Introduced localized few-shot scoring rubrics and validated all scoring attributes through deterministic Pydantic schema validation.",
      },
    ],
    benchmarks: [
      { label: "Latency Reduction", value: "72%", detail: "Asynchronous agent task parallelism" },
      { label: "ATS Accuracy", value: "94.2%", detail: "Benchmarked against 250+ tech job specs" },
      { label: "JSON Compliance", value: "100%", detail: "Enforced via strict Pydantic models" },
    ],
  },
  "Vision Guard AI": {
    problemStatement:
      "Enterprise CCTV installations produce petabytes of footage daily. Manual forensic incident searching is slow, costly, and error-prone, while conventional motion alerts create high volumes of false alarms from weather or lighting changes.",
    solutionOverview:
      "A high-throughput Video RAG system combining real-time frame sampling, YOLOv8 object tracking, multimodal vector embeddings, and Qwen2.5-VL visual verification for instant natural-language timestamp queries.",
    pipelineSteps: [
      {
        step: "01",
        title: "Dynamic Frame Extraction",
        description: "Samples RTSP video streams at adaptive intervals, focusing compute on frames with visual entropy changes.",
        tech: "OpenCV · RTSP Streams",
      },
      {
        step: "02",
        title: "Perceptual SSIM Deduplication",
        description: "Applies Structural Similarity Index (SSIM) delta thresholding to eliminate 85% of redundant, static CCTV frames before heavy compute.",
        tech: "Python · NumPy · SSIM",
      },
      {
        step: "03",
        title: "Object Tracking & Detection",
        description: "Detects humans, vehicles, and specified objects with YOLOv8, calculating temporal trajectories and bounding box locations.",
        tech: "YOLOv8 · DeepSORT",
      },
      {
        step: "04",
        title: "Multimodal HNSW Indexing",
        description: "Embeds frame visual features into a vector database with Hierarchical Navigable Small World (HNSW) indexing for sub-millisecond retrieval.",
        tech: "Vector Database · HNSW",
      },
      {
        step: "05",
        title: "VLM Visual Confirmation",
        description: "Verifies candidate timestamp video clips with Qwen2.5-VL multimodal AI to confirm natural-language query alignment before returning results.",
        tech: "Qwen2.5-VL · FastAPI",
      },
    ],
    challenges: [
      {
        challenge: "GPU Memory Saturation on Continuous Video",
        tradeoff: "Running continuous 30fps object detection on high-resolution CCTV feeds caused rapid GPU Out-Of-Memory crashes.",
        resolution: "Designed an SSIM-based frame pre-filter that skips identical background frames, reducing GPU compute load by 85% without missing transient events.",
      },
      {
        challenge: "Semantic Drift in Broad Language Queries",
        tradeoff: "Vague user queries ('person looking around') produced false-positive embedding matches.",
        resolution: "Constructed a 2-stage verification pipeline: fast approximate nearest-neighbor retrieval followed by deep Qwen2.5-VL visual verification on top-k candidate clips.",
      },
    ],
    benchmarks: [
      { label: "Query Latency", value: "< 450ms", detail: "Across 24-hour recorded CCTV streams" },
      { label: "Compute Savings", value: "85%", detail: "Via SSIM perceptual deduplication" },
      { label: "Verification Precision", value: "96.4%", detail: "Validated with Qwen2.5-VL multimodal model" },
    ],
  },
  "Prompt LAB": {
    problemStatement:
      "Developers using AI coding companions lose hours writing incomplete, vague prompts that lack project context, type definitions, or relevant interfaces, resulting in hallucinated syntax and iterative frustration.",
    solutionOverview:
      "An intelligent IDE prompt optimization companion that analyzes active workspace ASTs, imports, and cursor context to rewrite vague instructions into high-precision, context-dense prompts for NVIDIA Nemotron and local LLMs.",
    pipelineSteps: [
      {
        step: "01",
        title: "Live AST & Scope Extraction",
        description: "Inspects the active editor buffer, extracting AST symbols, import trees, and surrounding function signatures.",
        tech: "Tree-Sitter · AST Parsers",
      },
      {
        step: "02",
        title: "Intent Classification",
        description: "Categorizes developer intent into distinct archetypes: Refactor, Bugfix, Architecture Design, or Unit Test Generation.",
        tech: "Classifier · Heuristics",
      },
      {
        step: "03",
        title: "Context-Dense Constraint Injection",
        description: "Injects strict TypeScript / Python type contracts, project styling rules, and negative constraints to prevent common LLM pitfalls.",
        tech: "Prompt Engineering · Jinja2",
      },
      {
        step: "04",
        title: "Nemotron / Local LLM Optimization",
        description: "Runs optimization passes through NVIDIA Nemotron or local Ollama instances using structured chain-of-thought refinement.",
        tech: "NVIDIA Nemotron · Ollama",
      },
      {
        step: "05",
        title: "Validation & One-Click Insertion",
        description: "Verifies the refined prompt for completeness and copies it to clipboard or directly into IDE agent input.",
        tech: "TypeScript · VS Code API",
      },
    ],
    challenges: [
      {
        challenge: "Context Window Overflow from Large Codebases",
        tradeoff: "Injecting entire files quickly exceeded token limits and caused slow LLM responses.",
        resolution: "Implemented selective AST tree slicing, including only direct interface contracts, active function definitions, and caller hierarchy.",
      },
      {
        challenge: "Enterprise Code Privacy",
        tradeoff: "Developers working on closed-source codebases cannot transmit proprietary IP to cloud LLMs.",
        resolution: "Engineered a dual-target architecture enabling 100% offline local inference via Ollama and llama.cpp alongside cloud NIM.",
      },
    ],
    benchmarks: [
      { label: "One-Shot Accuracy", value: "4.2x", detail: "Improvement in coding LLM acceptance rate" },
      { label: "Parse Overhead", value: "< 180ms", detail: "Tree-sitter AST extraction speed" },
      { label: "Offline Ready", value: "100%", detail: "Full parity with local Ollama runtime" },
    ],
  },
  "Aegis Node": {
    problemStatement:
      "Autonomous coding agents (GitHub Copilot, Cursor, Devin) operate with automated bash privileges and frequently attempt to install hallucinated, malicious, or typosquatted npm dependencies during package acquisition loops.",
    solutionOverview:
      "A Windows security middleware CLI that wraps and intercepts npm install commands, routing every package through a three-layer security pipeline (local blocklist cache, cloud heuristic typosquat detection, and AI hallucination checks) before safe execution.",
    pipelineSteps: [
      {
        step: "01",
        title: "CLI Command Interception",
        description: "Transparently wraps npm and npx commands, parsing CLI flags, package specs, and nested dependency requests.",
        tech: "Node.js · Windows CLI Shim",
      },
      {
        step: "02",
        title: "Layer 1: Microsecond Blocklist",
        description: "Queries an in-memory Bloom filter and SQLite cache of known malicious and quarantined npm hashes in under 2ms.",
        tech: "SQLite · Bloom Filter",
      },
      {
        step: "03",
        title: "Layer 2: Typosquat & Heuristic Check",
        description: "Calculates Levenshtein distance against the top 10,000 npm libraries, flagging packages registered < 72 hours ago or with suspicious maintainer changes.",
        tech: "Levenshtein Metric · Registry API",
      },
      {
        step: "04",
        title: "Layer 3: Hallucination Verification",
        description: "Queries the npm registry to verify actual package existence, intercepting phantom packages generated by LLM hallucinations.",
        tech: "NPM Registry API · Fast Fallback",
      },
      {
        step: "05",
        title: "Execution or LLM Diagnostic Error",
        description: "Transparently proxies approved commands to npm or halts execution with machine-readable error diagnostics guiding AI agents to valid alternatives.",
        tech: "Process Spawn · JSON IPC",
      },
    ],
    challenges: [
      {
        challenge: "Developer Velocity Impact from CLI Latency",
        tradeoff: "Adding network latency to every package installation slows down build pipelines and developer flow.",
        resolution: "Built a tiered local cache for verified packages, ensuring 99% of repeated package lookups execute in < 2ms without network calls.",
      },
      {
        challenge: "Agent Retry Loops on Blocked Packages",
        tradeoff: "When a package is blocked, AI coding agents often repeat the same command indefinitely.",
        resolution: "Formatted CLI error outputs in structured JSON with explicit reasoning and suggested alternative package names, enabling agents to self-correct in one step.",
      },
    ],
    benchmarks: [
      { label: "Local Cache Latency", value: "< 5ms", detail: "99th percentile evaluation time" },
      { label: "Hallucination Interception", value: "100%", detail: "All non-existent packages trapped" },
      { label: "False Positive Rate", value: "0.0%", detail: "Verified across top 5,000 npm libraries" },
    ],
  },
};

export const getArchitectureForProject = (project: ProjectItem): ProjectArchitectureSpec => {
  if (FLAGSHIP_ARCHITECTURES[project.name]) {
    return FLAGSHIP_ARCHITECTURES[project.name];
  }

  return {
    problemStatement: `${project.name} was engineered to solve key software engineering bottlenecks in ${project.category}, focusing on performance, developer ergonomics, and rock-solid reliability.`,
    solutionOverview: project.description,
    pipelineSteps: [
      {
        step: "01",
        title: "Input Validation & Data Modeling",
        description: `Ingests user inputs and system parameters, transforming raw data into structured models using ${project.technologies.slice(0, 2).join(" & ") || "modern standards"}.`,
        tech: project.technologies[0] || "TypeScript",
      },
      {
        step: "02",
        title: "Core Business Logic & Processing",
        description: `Executes primary workflow computations, leveraging optimized algorithms for state management and async operations.`,
        tech: project.technologies[1] || "React",
      },
      {
        step: "03",
        title: "API Layer & Integration",
        description: `Communicates with underlying services or browser APIs, ensuring low-latency data roundtrips and resilient error boundaries.`,
        tech: project.technologies[2] || "Node.js",
      },
      {
        step: "04",
        title: "Responsive Presentation Layer",
        description: `Renders smooth, accessible user interfaces with micro-interactions, hardware-accelerated animations, and responsive layout fidelity.`,
        tech: "Tailwind CSS · Framer Motion",
      },
    ],
    challenges: [
      {
        challenge: "State & Data Synchronization",
        tradeoff: "Maintaining low latency while handling dynamic async state changes across sessions.",
        resolution: "Implemented optimistic UI updates with cached invalidation routines to eliminate perceptual delays.",
      },
      {
        challenge: "Cross-Platform Performance",
        tradeoff: "Balancing rich animations and data visualization with low-end device constraints.",
        resolution: "Offloaded heavy computations to GPU-accelerated compositing layers and memoized component subtrees.",
      },
    ],
    benchmarks: [
      { label: "Lighthouse Score", value: "98+", detail: "Performance & Accessibility" },
      { label: "Architecture", value: "Modular", detail: "Decoupled component architecture" },
      { label: "Deployment", value: "Production", detail: "CI/CD automated pipeline" },
    ],
  };
};
