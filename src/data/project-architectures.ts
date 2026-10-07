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
      "An end-to-end full-stack career orchestration platform built with Python, FastAPI, and React. It orchestrates specialized processing modules (ATS Auditor, Mock Interviewer, Roadmap Architect, Job Matcher) collaborating over a unified relational datastore with real-time feedback loops.",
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
        title: "Orchestrated Processing Pipeline",
        description: "Four specialized processing services execute in an orchestrated topology: ATS Auditor benchmarks against job criteria, Mock Interviewer simulates technical rounds, and Roadmap Architect generates customized learning milestones.",
        tech: "Python · FastAPI · Services",
      },
      {
        step: "04",
        title: "Pydantic Schema Validation",
        description: "Validates all structured outputs against strict Pydantic schemas, enforcing type-safe JSON contracts and eliminating malformed responses.",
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
        challenge: "Microservice Coordination Latency",
        tradeoff: "Running the four services sequentially made each turn slow.",
        resolution: "Independent tasks, including ATS scoring and roadmap generation, run concurrently with Python asyncio.gather.",
      },
      {
        challenge: "Evaluation Rubric Consistency",
        tradeoff: "Unconstrained scoring rubrics led to high scoring variance across resume revisions.",
        resolution: "Introduced standardized scoring rubrics and validated all scoring attributes through deterministic Pydantic schema validation.",
      },
    ],
    benchmarks: [],
  },
  "Vision Guard": {
    problemStatement:
      "Enterprise CCTV installations produce petabytes of footage daily. Manual forensic incident searching is slow, costly, and error-prone, while conventional motion alerts create high volumes of false alarms from weather or lighting changes.",
    solutionOverview:
      "A high-throughput video indexing and search system combining real-time frame sampling, object tracking, visual embeddings, and multimodal verification for instant timestamp queries.",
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
        description: "Applies Structural Similarity Index (SSIM) delta thresholding to skip redundant static CCTV frames before heavy compute.",
        tech: "Python · NumPy · SSIM",
      },
      {
        step: "03",
        title: "Object Tracking & Detection",
        description: "Detects humans, vehicles, and specified objects, calculating temporal trajectories and bounding box locations.",
        tech: "Computer Vision · DeepSORT",
      },
      {
        step: "04",
        title: "Vector Feature Indexing",
        description: "Embeds frame visual features into an indexed database with Hierarchical Navigable Small World (HNSW) indexing for sub-millisecond retrieval.",
        tech: "Vector Index · HNSW",
      },
      {
        step: "05",
        title: "Verification & Timestamping",
        description: "Verifies candidate timestamp video clips with visual verification algorithms before returning results.",
        tech: "Python · FastAPI",
      },
    ],
    challenges: [
      {
        challenge: "System Memory Saturation on Continuous Video",
        tradeoff: "Running continuous 30fps object processing on high-resolution CCTV feeds caused rapid buffer exhaustion.",
        resolution: "An SSIM frame pre-filter skips identical background frames before the heavier processing step.",
      },
      {
        challenge: "Precision Drift in Broad Search Queries",
        tradeoff: "Vague search terms produced false-positive indexing matches.",
        resolution: "Constructed a 2-stage verification pipeline: fast approximate nearest-neighbor retrieval followed by secondary clip verification.",
      },
    ],
    benchmarks: [],
  },
  "Prompt LAB": {
    problemStatement:
      "Developers using developer companions lose hours writing incomplete, vague instructions that lack project context, type definitions, or relevant interfaces, resulting in invalid syntax and iterative frustration.",
    solutionOverview:
      "An intelligent IDE context optimization companion that analyzes active workspace ASTs, imports, and cursor context to generate high-precision, context-dense specifications and templates.",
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
        description: "Injects strict TypeScript / Python type contracts, project styling rules, and deterministic constraints.",
        tech: "AST Analysis · Jinja2",
      },
      {
        step: "04",
        title: "Template & Spec Optimization",
        description: "Runs optimization passes through structured AST rule engines and local transformation filters.",
        tech: "Python · Jinja2 · Parsers",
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
        tradeoff: "Injecting entire files quickly exceeded processing limits and caused slow responses.",
        resolution: "Implemented selective AST tree slicing, including only direct interface contracts, active function definitions, and caller hierarchy.",
      },
      {
        challenge: "Enterprise Code Privacy",
        tradeoff: "Developers working on closed-source codebases cannot transmit proprietary IP over external networks.",
        resolution: "The optimizer runs locally with zero external network transmission.",
      },
    ],
    benchmarks: [],
  },
  "Aegis Node": {
    problemStatement:
      "Automated package installation loops in modern workflows frequently encounter malicious, compromised, or typosquatted npm dependencies during package acquisition.",
    solutionOverview:
      "A Windows security middleware CLI that wraps and intercepts npm install commands, routing every package through a three-layer security pipeline (local blocklist cache, cloud heuristic typosquat detection, and registry integrity checks) before safe execution.",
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
        title: "Layer 3: Integrity Verification",
        description: "Queries the npm registry to verify actual package existence, checksums, and publish history.",
        tech: "NPM Registry API · Fast Fallback",
      },
      {
        step: "05",
        title: "Execution or Diagnostic Error",
        description: "Transparently proxies approved commands to npm or halts execution with machine-readable error diagnostics guiding developers to valid alternatives.",
        tech: "Process Spawn · JSON IPC",
      },
    ],
    challenges: [
      {
        challenge: "Developer Velocity Impact from CLI Latency",
        tradeoff: "Adding network latency to every package installation slows down build pipelines and developer flow.",
        resolution: "Verified packages stay in a local cache so repeated lookups do not wait on the network.",
      },
      {
        challenge: "Automated Retry Loops on Blocked Packages",
        tradeoff: "When a package is blocked, automated scripts often repeat the same command indefinitely.",
        resolution: "Formatted CLI error outputs in structured JSON with explicit reasoning and suggested alternative package names, enabling scripts to self-correct in one step.",
      },
    ],
    benchmarks: [],
  },
  "UX Psych Design": {
    problemStatement:
      "Rapidly built modern user interfaces frequently violate core UX heuristics, exhibit low accessibility compliance, and lack structured decision logging.",
    solutionOverview:
      "A psychologically-grounded UI/UX design framework implementing a rigorous 5-phase engineering workflow (Discover, Flow, Tokens, Build, Review), 30 cognitive psychology laws, and automated WCAG 2.2 AA accessibility validation.",
    pipelineSteps: [
      {
        step: "01",
        title: "Phase 1: Discovery & Scoping",
        description: "Enforces single-batch requirement probing or explicit assumption mapping before pixel generation to prevent scope drift.",
        tech: "Specification Protocol · Assumption Ledger",
      },
      {
        step: "02",
        title: "Phase 2: Cognitive Flow Mapping",
        description: "Structures user journeys, Hick-Hyman decision trees, and progressive disclosure architecture chunked under Miller's 7±2 rule.",
        tech: "Cognitive Heuristics · IA Mapping",
      },
      {
        step: "03",
        title: "Phase 3: Design Token System",
        description: "Establishes a 4px mathematical grid, harmonic typography scales, and tokenized APCA/WCAG contrast pairs across dark/light modes.",
        tech: "Design Tokens · Contrast Math",
      },
      {
        step: "04",
        title: "Phase 4: Component State Matrix",
        description: "Builds comprehensive 8+ state coverage (default, hover, focus, active, disabled, loading, error, success, empty) with single dominant focal action (von Restorff effect).",
        tech: "Component Specs · State Harness",
      },
      {
        step: "05",
        title: "Phase 5: Self-Review & Verification",
        description: "Executes pre-delivery quality audits, checking against 30 behavioral laws, dark-pattern boundaries, and generating principle-mapped decision logs.",
        tech: "Audit Engine · WCAG 2.2 AA",
      },
    ],
    challenges: [
      {
        challenge: "Unverified Framework Assumptions",
        tradeoff: "Interfaces frequently lack empirical UX justification for arbitrary layouts or metrics.",
        resolution: "Enforced strict verification contracts requiring explicit traceability to established psychological laws and cognitive models.",
      },
      {
        challenge: "Premature Code Generation",
        tradeoff: "Developers often rush to write JSX/CSS without analyzing information hierarchy or edge states.",
        resolution: "Architected gated workflow phases requiring explicit discovery checkpoints and state matrices before any component implementation.",
      },
    ],
    benchmarks: [],
  },
};

export const getArchitectureForProject = (project: ProjectItem): ProjectArchitectureSpec => {
  if (FLAGSHIP_ARCHITECTURES[project.name]) {
    return FLAGSHIP_ARCHITECTURES[project.name];
  }

  return {
    problemStatement: "",
    solutionOverview: project.description,
    pipelineSteps: [],
    challenges: [],
    benchmarks: [],
  };
};
